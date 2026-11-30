//% color=#1565C0 icon="\uf120" block="Xtron SSH UI"
namespace xtronssh {
    /**
     * Small fixed-size terminal line buffer suitable for the Xtron Pro display.
     */
    export class TerminalBuffer {
        private buffer: string[]
        private capacity: number
        private input: string

        constructor(lines: number) {
            this.capacity = Math.max(1, Math.min(8, lines))
            this.buffer = []
            this.input = ""
        }

        addLine(line: string): void {
            this.buffer.push(line)
            while (this.buffer.length > this.capacity) this.buffer.shift()
        }

        setInput(value: string): void {
            this.input = value
        }

        lines(): string[] {
            let result = this.buffer.slice()
            if (this.input.length) result.push("> " + this.input)
            while (result.length > this.capacity) result.shift()
            return result
        }

        clear(): void {
            this.buffer = []
            this.input = ""
        }
    }

    /**
     * Strip control characters before displaying data received from a remote shell.
     * A production terminal renderer must additionally implement ANSI escape parsing.
     */
    export function safeDisplayText(value: string): string {
        let out = ""
        for (let i = 0; i < value.length; i++) {
            let code = value.charCodeAt(i)
            if (code == 9 || code == 10 || code == 13 || (code >= 32 && code <= 126))
                out += value.charAt(i)
        }
        return out
    }

    /**
     * Map a key and modifier flags to a basic ASCII character or control byte.
     * This is input encoding only; it does not send data to a network.
     */
    export function encodeKey(key: string, shift: boolean, ctrl: boolean, alt: boolean, superKey: boolean): string {
        if (key == "ENTER") return "\r"
        if (key == "BACKSPACE") return "\x7f"
        if (key == "TAB") return "\t"
        if (key == "SPACE") return " "
        if (key.length != 1) return ""
        let ch = shift ? key.toUpperCase() : key
        if (ctrl && ch.length == 1) {
            let c = ch.toLowerCase().charCodeAt(0)
            if (c >= 97 && c <= 122) return String.fromCharCode(c - 96)
        }
        // Alt/Super are modifier metadata for a future transport layer.
        return ch
    }
}

