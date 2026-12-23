import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'

export default function TripScreen() {
  return (
    <Page title="Trip">
      <StateView kind="empty" title="Trips aren't here yet" message="You'll start a trip at a reserve and tick off what you see and hear." />
    </Page>
  )
}
