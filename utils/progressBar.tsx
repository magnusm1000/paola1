import React from 'react'

interface ProgressBarProps {
    goal: number,
    achieved: number,
    unit: {
        label: string,
        divisor: number,
    }
}

const ProgressBar = ({
    goal,
    achieved,
    unit: {
        label,
        divisor
    }
}: ProgressBarProps) => {
    const progressPercentage = ((achieved / goal) * 100)

    return (
        <div><div className='w-full bg-gray-200 h-4'>
            <div
                className='bg-green-700 h-4'
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            ></div>
        </div>
            <p>{Math.floor(achieved / divisor)} / {Math.floor(goal / divisor)} {label}</p></div>

    )
}

export default ProgressBar