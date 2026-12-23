import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'

export default function CollectionScreen() {
  return (
    <Page title="Collection">
      <StateView kind="empty" title="Your collection isn't here yet" message="Every bird you've found will be kept here, with your photos." />
    </Page>
  )
}
