import React from 'react'
import { Button } from '../../src/components/ui/button'

/** A shadcn Button with the portfolio's material variant and target sizing. */
export const Action = React.forwardRef(function Action(
  { variant = 'default', size = 'default', className = '', ...props }, ref
) {
  const classes = ['control', variant, size === 'icon' ? 'icon' : '', className].filter(Boolean).join(' ')
  return <Button ref={ref} variant={variant} size={size} className={classes} {...props} />
})
