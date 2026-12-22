import { useCallback } from 'react'
import { toast } from 'sonner'
import { translate } from '@/i18n/i18n'
import { useConfirmationDialog } from '../dismiss/confirmation/confirmation-dialog-context'
import type { PairedMobileDevice } from './paired-mobile-devices'

/** Asks before a phone is removed. One signed in to Orca is signed out everywhere. */
export function useConfirmPhoneRemoval(): (
  devices: readonly PairedMobileDevice[],
  deviceId: string
) => Promise<boolean> {
  const confirm = useConfirmationDialog()
  return useCallback(
    async (devices, deviceId) => {
      const phone = devices.find((device) => device.deviceId === deviceId)
      return (
        !phone ||
        (await confirm({
          title: translate('auto.components.mobile.phoneRemoval.title', 'Remove {{deviceName}}?', {
            deviceName: phone.name
          }),
          description: phone.signedIn
            ? translate(
                'auto.components.mobile.phoneRemoval.description',
                'It will be signed out of Orca and can’t open your computers anymore.'
              )
            : translate(
                'auto.components.mobile.phoneRemoval.pairedDescription',
                'It can’t connect until you pair it again.'
              ),
          confirmLabel: translate('auto.components.mobile.phoneRemoval.remove', 'Remove'),
          confirmVariant: 'destructive'
        }))
      )
    },
    [confirm]
  )
}

/** `stillSignedIn`: this computer cut it off, but Orca has yet to sign it out for the others. */
export function toastPhoneRemoved(stillSignedIn?: boolean): void {
  if (!stillSignedIn) {
    toast.success(translate('auto.components.mobile.phoneRemoval.removed', 'Phone removed'))
    return
  }
  toast.success(
    translate('auto.components.mobile.phoneRemoval.removedHere', 'Removed from this computer'),
    {
      description: translate(
        'auto.components.mobile.phoneRemoval.stillSignedIn',
        'Orca couldn’t sign the phone out yet, so it can still open your other computers. Orca will keep trying.'
      )
    }
  )
}

export function toastPhoneNotRemoved(): void {
  toast.error(
    translate('auto.components.mobile.phoneRemoval.notRemoved', 'Couldn’t remove the phone')
  )
}
