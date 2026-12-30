export function formatEventDescription(durationInMinutes: number) {
    const hours = Math.floor(durationInMinutes / 60)
    const minutes = durationInMinutes % 60
    const minutesString = `${minutes} ${minutes === 1 ? "minute" : "minutes"}`
    const hoursString = `${hours} ${hours === 1 ? "hour" : "hours"}`

    if (hours === 0) return minutesString
    if (minutes === 0) return hoursString
    return `${hoursString} ${minutesString}`
}
export function formatTimezoneOffset(timezone: string) {
    return new Intl.DateTimeFormat(undefined, {
        timeZone: timezone,
        timeZoneName: "shortOffset"
    }).formatToParts(new Date()).find(part => part.type ==
        "timeZoneName")?.value
}

export function formatDate(
    date: Date,
    options?: Intl.DateTimeFormatOptions
) {
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        ...options,
    }).format(date)
}