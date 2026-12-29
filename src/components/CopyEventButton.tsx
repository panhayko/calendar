"use client"

import { useEffect, useRef, useState } from "react"
import { Copy, CopyCheck, CopyX } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { ComponentProps } from "react"
import { string } from "zod"

type CopyState = "idle" | "copied" | "error"

export function CopyEventButton({
    eventId,
    clerkUserId,
    className,
    variant,
    size,
    ...buttonProps
}: Omit<ComponentProps<typeof Button>, "children" | "onClick"> & {
    eventId: string
    clerkUserId: string
}
) {
    const [copyState, setCopyState] = useState<CopyState>("idle")
    const CopyIcon = getCopyIcon(copyState)

    return (
        <Button
            {...buttonProps}
            onClick={() => {
                navigator.clipboard
                    .writeText(`${location.origin}/book/${clerkUserId}/${eventId}`)
                    .then(() => {
                        setCopyState("copied")
                        setTimeout(() => setCopyState("idle"), 2000)
                    }).catch(() => {
                        setCopyState("error")
                        setTimeout(() => setCopyState("idle"), 2000)
                    })
            }}
        >
            <CopyIcon className="size-4 mr-2" />
            {getCopyLabel(copyState)}
        </Button>
    )
}

function getCopyIcon(copyState: CopyState) {
    switch (copyState) {
        case "idle":
            return Copy
        case "copied":
            return CopyCheck
        case "error":
            return CopyX
    }
}

function getCopyLabel(copyState: CopyState) {
    switch (copyState) {
        case "idle":
            return "Copy Link"
        case "copied":
            return "Copied!"
        case "error":
            return "Error"
    }
}