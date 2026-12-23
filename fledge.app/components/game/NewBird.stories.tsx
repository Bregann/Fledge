import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { storySets } from '../../.storybook/world/birds'
import { storyPhotos, storyProgress } from '../../.storybook/world/trips'
import NewBird from './NewBird'

const find = { isNewHere: true, isNewEver: false, isRegular: true, before: storyProgress(31), after: storyProgress(32), badge: null, finishedSets: [] }

const meta = {
  component: NewBird,
  args: { code: 'goldeneye', name: 'Goldeneye', reserveName: 'Fairburn Ings', find, rarity: 'Scarce here', method: 'Seen', photo: null, onMethodChange: fn(), onAddPhoto: fn() },
  globals: { viewport: { value: 'phone' } },
} satisfies Meta<typeof NewBird>

export default meta
type Story = StoryObj<typeof meta>

export const NewHere: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('New for Fairburn Ings')).toBeVisible()
    await expect(canvas.getByText('32 of 70 found. 3 more for silver.')).toBeVisible()
    await userEvent.click(canvas.getByRole('radio', { name: 'Heard' }))
    await expect(args.onMethodChange).toHaveBeenCalledWith('Heard')
    await userEvent.click(canvas.getByRole('button', { name: 'Add your photo' }))
    await expect(args.onAddPhoto).toHaveBeenCalledOnce()
  },
}

export const EarnedBadge: Story = {
  args: { find: { ...find, isNewEver: true, before: storyProgress(34), after: storyProgress(35), badge: 'Silver' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('New to your life list')).toBeVisible()
    await expect(canvas.getByText('Silver badge for Fairburn Ings!')).toBeVisible()
  },
}

export const FinishedSet: Story = {
  args: { find: { ...find, isNewHere: false, finishedSets: [storySets[0]] }, method: 'Heard' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Found at Fairburn Ings')).toBeVisible()
    await expect(canvas.getByText("That's all of Winter wildfowl!")).toBeVisible()
  },
}

export const Bonus: Story = {
  args: { find: { ...find, isRegular: false, after: storyProgress(31) }, rarity: 'Rare here' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('A bonus bird, on top of the usual 70.')).toBeVisible()
  },
}

/** A photo says it was seen, so there's nothing left to choose */
export const Photographed: Story = {
  args: { photo: storyPhotos[0] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radio')).toBeNull()
  },
}

export const Dark: Story = { globals: { theme: 'dark' } }
