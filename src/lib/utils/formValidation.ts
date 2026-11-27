import { FieldErrors } from 'react-hook-form'
import { toast } from 'sonner'

/**
 * Traverses nested React Hook Form errors and returns the first user-friendly error message.
 */
export function getFirstFormErrorMessage(errors: FieldErrors<any>): string {
  if (!errors || typeof errors !== 'object') {
    return 'Please correct the highlighted fields.'
  }

  for (const key of Object.keys(errors)) {
    const error = errors[key]
    if (!error) continue

    if (typeof error.message === 'string' && error.message.trim().length > 0) {
      return error.message
    }

    if (Array.isArray(error)) {
      for (const itemErr of error) {
        if (!itemErr) continue
        for (const subKey of Object.keys(itemErr)) {
          const subErr = itemErr[subKey]
          if (subErr && typeof subErr.message === 'string' && subErr.message.trim().length > 0) {
            return subErr.message
          }
        }
      }
    } else if (typeof error === 'object') {
      const nestedMsg = getFirstFormErrorMessage(error as FieldErrors<any>)
      if (nestedMsg && nestedMsg !== 'Please correct the highlighted fields.') {
        return nestedMsg
      }
    }
  }

  return 'Please correct the highlighted fields.'
}

/**
 * Standard onInvalid callback handler for React Hook Form handleSubmit(onSubmit, onInvalid).
 * Ensures silent form validation failures never occur anywhere in the application.
 */
export function handleFormValidationError(
  errors: FieldErrors<any>,
  title: string = 'Validation Error'
): void {
  const message = getFirstFormErrorMessage(errors)
  toast.error(title, { description: message })
}
