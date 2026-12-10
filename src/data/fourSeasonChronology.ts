import type { AuthoredStoryPackage } from '../features/authoredStory/types'

// Owner-approved 2026-12-10: one full riding day Aras ↔ Sarvan.
// Restore the locked opening (no third-day overlay); change only the three
// elapsed-time paragraphs. The historical JSON, IDs, choices and anchors stay intact.
const patches: Record<'ru' | 'uz', readonly { from: string; to: string }[]> = {
  "ru": [
    {
      "from": "После нескольких дней между Сарваном и Арасом город наконец снова был совсем рядом.",
      "to": "После долгого дня в пути город наконец снова был совсем рядом."
    },
    {
      "from": "Булут свернул туда так уверенно, будто последние несколько дней просто были очень длинной прогулкой.",
      "to": "Булут свернул туда так уверенно, будто дорога из Сарвана в Арас и обратно была одной длинной прогулкой."
    },
    {
      "from": "К концу ужина Самира впервые за несколько дней действительно почувствовала, что вернулась домой.",
      "to": "К концу ужина Самира наконец почувствовала, что вернулась домой."
    }
  ],
  "uz": [
    {
      "from": "Sarvan bilan Aras orasida bir necha kun yo‘lda yurgach, shahar nihoyat yana juda yaqin edi.",
      "to": "Uzoq yo‘ldan so‘ng shahar nihoyat yana juda yaqin edi."
    },
    {
      "from": "Bulut oxirgi bir necha kun shunchaki juda uzun sayr bo‘lgandek ishonch bilan o‘sha tomonga burildi.",
      "to": "Bulut o‘sha tomonga shunday ishonch bilan burildiki, go‘yo Arasga borib qaytish uning uchun oddiygina uzoq sayr edi."
    },
    {
      "from": "Kechki ovqat oxiriga kelib Samira bir necha kundan beri ilk bor rostdan ham uyiga qaytganini his qildi.",
      "to": "Kechki ovqat oxiriga kelib Samira nihoyat uyiga qaytganini his qildi."
    }
  ]
}

export const applyFourSeasonChronology = (story: AuthoredStoryPackage): AuthoredStoryPackage => {
  if (story.story_id !== 'seven_roads_dve_bashni' || (story.language !== 'ru' && story.language !== 'uz')) return story
  const first = story.parts[0]
  if (!first || first.part_id !== 'story3_part_1_old_yard_niche') {
    throw new Error(`Four-season chronology part mismatch: ${story.story_id}/${story.language}`)
  }

  const paragraphs = first.story_text.split('\n\n')
  for (const patch of patches[story.language]) {
    if (paragraphs.filter((paragraph) => paragraph === patch.from).length !== 1) {
      throw new Error(`Four-season chronology anchor mismatch: ${story.story_id}/${story.language}`)
    }
    if (first.image_slots.some((slot) => slot.phase === 'story_text' && slot.after_text === patch.from) ||
        (first.conditional_segments ?? []).some((segment) => segment.phase === 'story_text' && segment.after_text === patch.from)) {
      throw new Error(`Four-season chronology would disrupt an illustration or conditional anchor: ${story.story_id}`)
    }
    paragraphs[paragraphs.indexOf(patch.from)] = patch.to
  }
  return {
    ...story,
    parts: [{ ...first, story_text: paragraphs.join('\n\n') }, ...story.parts.slice(1)],
  }
}
