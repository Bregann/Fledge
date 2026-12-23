import StateView from '@/components/common/StateView'
import CreditSection from '@/components/credits/CreditSection'
import Page from '@/components/layout/Page'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { birdDatasetsQuery } from '@/helpers/api/queryHelper'
import { listeningCredits, mapCredits, photoCredits } from '@/helpers/ui/creditsHelper'
import { useQuery } from '@tanstack/react-query'

export default function CreditsScreen() {
  const { data, error, isLoading, refetch } = useQuery(birdDatasetsQuery())

  return (
    <Page title="Credits" kind="stack">
      <CreditSection title="Maps" intro="The map and the reserves' boundaries." credits={mapCredits} />
      {isLoading && <StateView kind="loading" />}
      {error && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && (
        <CreditSection
          title="Bird records"
          intro="The bird lists are made from records that people have shared through GBIF, the Global Biodiversity Information Facility."
          credits={data.datasets.map(({ title, url }) => ({ title, url }))}
        />
      )}
      <CreditSection title="Listening" intro="What Fledge uses to know birds by their sound." credits={listeningCredits} />
      <CreditSection title="Photos" intro="Shared on iNaturalist. They've been cropped to fit." credits={photoCredits()} />
    </Page>
  )
}
