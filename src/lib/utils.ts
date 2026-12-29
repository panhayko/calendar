export { cn } from "cn"

export function timeToInt(time: string) {
    return parseFloat(time.replace(":", "."))
}