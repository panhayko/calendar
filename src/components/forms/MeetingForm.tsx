"use client"

import Link from "next/link"
import { ControllerFieldState, ControllerRenderProps, FieldValues, useForm, UseFormStateReturn } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { meetingFormSchema } from "@/schema/meeting"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "../ui/form"
import { Button } from "../ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { createMeeting } from "@/server/actions/meeting"
import { useMemo } from "react"
import { toZonedTime } from "date-fns-tz"
import { Calendar } from "../ui/calendar"
import { CalendarIcon } from "lucide-react"
import { isSameDay } from "date-fns"
import { Textarea } from "../ui/textarea"
import { cn } from "cn"
import { formatDate } from "@/lib/formatter"
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover"
import { fromDate, toCalendarDate, type DateValue } from "@internationalized/date"
import { ReactServerDOMTurbopackClient } from "next/dist/server/route-modules/app-page/vendored/ssr/entrypoints"


function formatTimeZoneOffset(timezone: string) {
    try {
        const parts = new Intl.DateTimeFormat("en-US", {
            timeZone: timezone,
            timeZoneName: "shortOffset",
        }).formatToParts(new Date())

        return parts.find((part) => part.type === "timeZoneName")?.value ?? ""
    } catch {
        return ""
    }
}

export function MeetingForm({
    validTimes,
    eventId,
    clerkUserId,
}: {
    validTimes: Date[]
    eventId: string
    clerkUserId: string
}) {
    const form = useForm<z.infer<typeof meetingFormSchema>>({
        resolver: zodResolver(meetingFormSchema),
        defaultValues: {
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
    })
    console.log("test");
    const Timezone = form.watch("timezone")
    const date = form.watch("date")
    const validTimesInTimezone = useMemo(() => {
        return validTimes.map(date => toZonedTime(date, Timezone))
    }, [validTimes, Timezone])

    async function onSubmit(values: z.infer<typeof meetingFormSchema>) {
        const data = await createMeeting({
            ...values,
            eventId,
            clerkUserId,
            guestName: "",
        })

        if (data?.error) {
            form.setError("root", {
                message: "There was an error saving your event",
            })
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                {form.formState.errors.root?.message && (
                    <div className="text-sm font-medium text-red-600">
                        {form.formState.errors.root.message}
                    </div>
                )}

                <FormField
                    control={form.control}
                    name="timezone"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Timezone</FormLabel>
                            <FormControl>
                                <Select
                                    aria-label="Timezone"
                                    placeholder="Select a timezone"
                                    selectedKey={field.value || null}
                                    onSelectionChange={(key) => {
                                        field.onChange(key == null ? "" : String(key))
                                    }}
                                    className="w-full"
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Intl.supportedValuesOf("timeZone").map((timezone) => {
                                            const offset = formatTimeZoneOffset(timezone)
                                            const label = offset ? `${timezone} (${offset})` : timezone

                                            return (
                                                <SelectItem key={timezone} id={timezone} textValue={label}>
                                                    {label}
                                                </SelectItem>
                                            )
                                        })}
                                    </SelectContent>
                                </Select>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex gap-4 flex-col md:flex-row">
                    <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => {
                            const calendarValue: DateValue | undefined = field.value
                                ? toCalendarDate(fromDate(new Date(field.value), Timezone))
                                : undefined

                            return (
                                <FormItem className="flex-1">
                                    <FormLabel>Date</FormLabel>
                                    {/* <Popover> */}
                                    <FormControl>
                                        <PopoverTrigger>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className={cn(
                                                    "pl-3 text-left font-normal flex w-full",
                                                    !field.value && "text-muted-foreground"
                                                )}
                                            >
                                                {field.value ? formatDate(field.value) : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                            <PopoverContent className="w-auto p-0" placement="bottom start">
                                                <Calendar
                                                    value={calendarValue}
                                                    onChange={(date) => {
                                                        if (!date) {
                                                            field.onChange(undefined)
                                                            return
                                                        }
                                                        field.onChange(date.toDate(Timezone))
                                                    }}
                                                    isDateUnavailable={(date) => {
                                                        const jsDate = date.toDate(Timezone)
                                                        return !validTimesInTimezone.some((time) => isSameDay(jsDate, time))
                                                    }}
                                                />
                                            </PopoverContent>
                                        </PopoverTrigger>
                                    </FormControl>
                                    <PopoverContent className="w-auto p-0" placement="bottom start">
                                        <Calendar
                                            value={calendarValue}
                                            onChange={(date) => {
                                                if (!date) {
                                                    field.onChange(undefined)
                                                    return
                                                }
                                                field.onChange(date.toDate(Timezone))
                                            }}
                                            isDateUnavailable={(date) => {
                                                const jsDate = date.toDate(Timezone)
                                                return !validTimesInTimezone.some((time) => isSameDay(jsDate, time))
                                            }}
                                        />
                                    </PopoverContent>
                                    {/* </Popover> */}
                                    <FormMessage />
                                </FormItem>
                            )
                        }}
                    />
                </div>
                {/* <div className="flex gap-4 flex-col md:flex-row">
                    <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                            <Popover>
                                <FormItem className="flex-1">
                                    <FormLabel>Date</FormLabel>
                                    <PopoverTrigger>
                                        <FormControl>
                                            <Button
                                                variant="outline"
                                                className={cn(
                                                    "pl-3 text-left font-normal flex w-full",
                                                    !field.value && "text-muted-foreground"
                                                )}
                                            >
                                                {field.value ? (
                                                    formatDate(field.value)
                                                ) : (
                                                    <span>Pick a date</span>
                                                )}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar



                                        />
                                    </PopoverContent>
                                    <FormMessage />
                                </FormItem>
                            </Popover>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="startTime"
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormLabel>Time</FormLabel>
                                <Select
                                    disabled={date == null || timezone == null}
                                    onValueChange={value =>
                                        field.onChange(new Date(Date.parse(value)))
                                    }
                                    defaultValue={field.value?.toISOString()}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue
                                                placeholder={
                                                    date == null || timezone == null
                                                        ? "Select a date/timezone first"
                                                        : "Select a meeting time"
                                                }
                                            />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {validTimesInTimezone
                                            .filter(time => isSameDay(time, date))
                                            .map(time => (
                                                <SelectItem
                                                    key={time.toISOString()}
                                                    value={time.toISOString()}
                                                >
                                                    {formatTimeString(time)}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>

                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div> */}
                <div className="flex gap-2 justify-end">
                    <Button
                        isDisabled={form.formState.isSubmitting}
                        type="button"
                        variant="outline"
                    >
                        <Link href="/events">Cancel</Link>
                    </Button>
                    <Button isDisabled={form.formState.isSubmitting} type="submit">
                        Save
                    </Button>
                </div>
            </form >
        </Form >
    )
}