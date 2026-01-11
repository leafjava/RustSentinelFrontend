'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'

interface FloatingButtonProps {
  itemWidth?: number
  itemHeight?: number
  gapWidth?: number
  coefficientHeight?: number
  snap?: boolean
  dragThreshold?: number
  peekWidth?: number
  imageSrc?: string
  onClick?: () => void
}

export function FloatingButton({
  itemWidth = 80,
  itemHeight = 80,
  gapWidth = 20,
  coefficientHeight = 0.75,
  snap = true,
  dragThreshold = 3,
  peekWidth = 10,
  imageSrc = '/ai-assistant.png',
  onClick
}: FloatingButtonProps) {
  const floatButtonRef = useRef<HTMLDivElement>(null)
  
  const [left, setLeft] = useState(0)
  const [top, setTop] = useState(0)
  const [clientWidth, setClientWidth] = useState(0)
  const [clientHeight, setClientHeight] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [moved, setMoved] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [dockSide, setDockSide] = useState<'left' | 'right'>('right')
  
  const pointerIdRef = useRef<number | null>(null)
  const startXRef = useRef(0)
  const startYRef = useRef(0)
  const offsetXRef = useRef(0)
  const offsetYRef = useRef(0)

  const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)

  const measure = () => {
    setClientWidth(document.documentElement.clientWidth)
    setClientHeight(document.documentElement.clientHeight)
  }

  const placeInitial = (width: number, height: number) => {
    const newLeft = width - itemWidth - gapWidth
    const newTop = clamp(
      height * coefficientHeight,
      gapWidth,
      height - itemHeight - gapWidth
    )
    setLeft(newLeft)
    setTop(newTop)
    setDockSide('right')
  }

  const transformStyle = useMemo(() => {
    if (hovering || dragging) return 'translateX(0)'
    if (dockSide === 'left') {
      return `translateX(calc(-100% + ${peekWidth}px))`
    }
    return `translateX(calc(100% - ${peekWidth}px))`
  }, [hovering, dragging, dockSide, peekWidth])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) return
    
    const pointerId = e.pointerId
    pointerIdRef.current = pointerId
    e.currentTarget.setPointerCapture(pointerId)

    setDragging(true)
    setMoved(false)
    setHovering(true)

    startXRef.current = e.clientX
    startYRef.current = e.clientY
    offsetXRef.current = e.clientX - left
    offsetYRef.current = e.clientY - top

    if (floatButtonRef.current) {
      floatButtonRef.current.style.transition = 'none'
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || e.pointerId !== pointerIdRef.current) return

    const newLeft = e.clientX - offsetXRef.current
    const newTop = e.clientY - offsetYRef.current

    const maxL = clientWidth - itemWidth - gapWidth
    const maxT = clientHeight - itemHeight - gapWidth

    setLeft(clamp(newLeft, gapWidth, maxL))
    setTop(clamp(newTop, gapWidth, maxT))

    if (!moved) {
      const dx = e.clientX - startXRef.current
      const dy = e.clientY - startYRef.current
      if (Math.hypot(dx, dy) > dragThreshold) {
        setMoved(true)
      }
    }
  }

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const pointerId = pointerIdRef.current
    if (dragging && pointerId !== null && e.pointerId === pointerId) {
      try {
        e.currentTarget.releasePointerCapture(pointerId)
      } catch {}
    }
    pointerIdRef.current = null
    setDragging(false)

    if (floatButtonRef.current) {
      floatButtonRef.current.style.transition = 'all 0.3s ease'
    }

    const targetLeft = clientWidth - itemWidth - gapWidth
    setDockSide('right')
    
    if (snap) {
      setLeft(clamp(targetLeft, gapWidth, clientWidth - itemWidth - gapWidth))
    } else {
      setLeft(clamp(left, gapWidth, clientWidth - itemWidth - gapWidth))
    }
    
    setTop(clamp(top, gapWidth, clientHeight - itemHeight - gapWidth))
  }

  const onMouseEnter = () => {
    setHovering(true)
  }

  const onMouseLeave = () => {
    setHovering(false)
  }

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation()
    if (moved) return
    onClick?.()
  }

  useEffect(() => {
    measure()
    const handleResize = () => {
      const newWidth = document.documentElement.clientWidth
      const newHeight = document.documentElement.clientHeight
      setClientWidth(newWidth)
      setClientHeight(newHeight)
      
      const newLeft = newWidth - itemWidth - gapWidth
      setLeft(clamp(newLeft, gapWidth, newWidth - itemWidth - gapWidth))
      setTop((prevTop) => clamp(prevTop, gapWidth, newHeight - itemHeight - gapWidth))
      
      setDockSide('right')
    }
    
    window.addEventListener('resize', handleResize, { passive: true })
    
    const timer = setTimeout(() => {
      const width = document.documentElement.clientWidth
      const height = document.documentElement.clientHeight
      if (width > 0 && height > 0) {
        placeInitial(width, height)
      }
    }, 0)

    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(timer)
    }
  }, [itemWidth, itemHeight, gapWidth, coefficientHeight])

  useEffect(() => {
    if (clientWidth > 0 && clientHeight > 0) {
      const newLeft = clientWidth - itemWidth - gapWidth
      setLeft(clamp(newLeft, gapWidth, clientWidth - itemWidth - gapWidth))
      const newTop = clamp(
        clientHeight * coefficientHeight,
        gapWidth,
        clientHeight - itemHeight - gapWidth
      )
      setTop(newTop)
    }
  }, [itemWidth, itemHeight, clientWidth, clientHeight, gapWidth, coefficientHeight])

  return (
    <div
      ref={floatButtonRef}
      className="fixed z-[999] touch-none cursor-grab select-none transition-all duration-300 ease-in-out hover:scale-110"
      style={{
        width: `${itemWidth}px`,
        height: `${itemHeight}px`,
        left: `${left}px`,
        top: `${top}px`,
        transform: transformStyle,
        cursor: dragging ? 'grabbing' : 'grab',
      }}
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onPointerDown(e)
      }}
      onPointerMove={(e) => {
        e.preventDefault()
        onPointerMove(e)
      }}
      onPointerUp={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onPointerUp(e)
      }}
      onPointerCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onPointerUp(e)
      }}
      onPointerLeave={(e) => {
        e.preventDefault()
        e.stopPropagation()
        onPointerUp(e)
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        handleClick(e)
      }}
    >
      <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg flex items-center justify-center">
        <svg 
          className="w-10 h-10 text-white" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" 
          />
        </svg>
      </div>
    </div>
  )
}
