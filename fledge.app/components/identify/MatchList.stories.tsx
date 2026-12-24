import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storyBirds } from '../../.storybook/world/birds'
import { storyFound } from '../../.storybook/world/trips'
import MatchList from './MatchList'

const meta = {
  component: MatchList,
  args: { matches: storyBirds.slice(0, 7), where: 'at Fairburn Ings in December', isRanked: true, found: storyFound, onClear: fn(), onSelect: fn() },
} satisfies Meta<typeof MatchList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('heading', { name: '7 birds fit' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Show all 7' }))
    await userEvent.click(canvas.getByRole('button', { name: /Mute swan/ }))
    await expect(args.onSelect).toHaveBeenCalledWith(storyBirds[5])
    await userEvent.click(canvas.getByRole('button', { name: 'Clear answers' }))
    await expect(args.onClear).toHaveBeenCalledOnce()
  },
}

export const One: Story = {
  args: { matches: storyBirds.slice(0, 1) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '1 bird fits' })).toBeVisible()
  },
}

export const None: Story = {
  args: { matches: [] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Try taking back the answer you're least sure of/)).toBeVisible()
  },
}

/** Before they've said anything */
export const NoAnswersYet: Story = {
  args: { onClear: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: '7 birds to start with' })).toBeVisible()
    await expect(canvas.queryByRole('button', { name: 'Clear answers' })).toBeNull()
  },
}

/** With no reserve, there's no telling which are likely */
export const AnywhereInTheUk: Story = {
  args: { where: 'in the UK', isRanked: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Found in the UK')).toBeVisible()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
