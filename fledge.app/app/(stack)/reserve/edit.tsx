import DeleteButton from '@/components/common/DeleteButton'
import StateView from '@/components/common/StateView'
import Page from '@/components/layout/Page'
import ReserveForm from '@/components/reserves/ReserveForm'
import { useAuth } from '@/context/authContext'
import { queryErrorMessage } from '@/helpers/api/apiError'
import { reserveQuery } from '@/helpers/api/queryHelper'
import { reserveApi } from '@/helpers/api/reserveApi'
import { useReserveChange } from '@/hooks/reserves/useReserveChange'
import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams, useRouter } from 'expo-router'

export default function EditReserveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { user } = useAuth()
  const { data, error, refetch } = useQuery(reserveQuery(Number(id)))
  const update = useReserveChange(reserveApi.updateReserve, () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/reserve/[id]', params: { id } })))
  // Its own page is gone too
  const remove = useReserveChange(reserveApi.deleteReserve, () => router.dismissTo('/'))

  if (!user?.isAdmin) {
    return <StateView kind="empty" title="You can't change reserves" message="Only the person who runs this Fledge can." />
  }

  return (
    <Page title="Edit reserve" kind="stack">
      {!data && !error && <StateView kind="loading" />}
      {!data && error && <StateView kind="error" message={queryErrorMessage(error)} onRetry={refetch} />}
      {data && (
        <>
          <ReserveForm
            initial={{ name: data.name, county: data.county, operator: data.operator ?? '' }}
            saveLabel="Save"
            saving={update.isPending}
            onSave={({ name, county, operator }) => update.mutate({ id: data.id, name, county, operator: operator.trim() === '' ? null : operator })}
          />
          <DeleteButton
            label="Remove reserve"
            question={`Remove ${data.name} for everyone on this Fledge? You can add it again later.`}
            onDelete={() => remove.mutate(data.id)}
          />
        </>
      )}
    </Page>
  )
}
