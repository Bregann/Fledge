import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import ReserveCollectionItem from './ReserveCollectionItem'

const collection = { reserveId: 3, progress: { photographed: 5, seen: 19, heard: 7, found: 31, total: 70 }, tripCount: 6 }

const meta = { component: ReserveCollectionItem, args: { collection, name: 'Fairburn Ings', onPress: fn() } } satisfies Meta<typeof ReserveCollectionItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('31 of 70 birds, 6 trips')).toBeVisible()
    await expect(canvas.getByText('Bronze. 4 more for silver')).toBeVisible()
    await userEvent.click(canvas.getByRole('button'))
    await expect(args.onPress).toHaveBeenCalledOnce()
  },
}

/** Its first trip hasn't been sent yet */
export const NoTotalYet: Story = {
  args: { collection: { ...collection, progress: { photographed: 0, seen: 0, heard: 0, found: 0, total: 0 }, tripCount: 1 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/ of /)).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
