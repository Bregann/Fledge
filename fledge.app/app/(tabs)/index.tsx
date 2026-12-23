import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'

export default function MapScreen() {
  return (
    <Page title="Map">
      <StateView kind="empty" title="The map isn't here yet" message="Bird reserves near you will show here, each with a ring for how much of its collection you've found." />
    </Page>
  )
}
