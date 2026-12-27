const labels = {
  Pepper__bell___Bacterial_spot: { en: 'Bell pepper · Bacterial spot', hi: 'शिमला मिर्च · जीवाणु धब्बा' },
  Pepper__bell___healthy: { en: 'Bell pepper · Healthy', hi: 'शिमला मिर्च · स्वस्थ' },
  Potato___Early_blight: { en: 'Potato · Early blight', hi: 'आलू · अगेती झुलसा' },
  Potato___healthy: { en: 'Potato · Healthy', hi: 'आलू · स्वस्थ' },
  Potato___Late_blight: { en: 'Potato · Late blight', hi: 'आलू · पछेती झुलसा' },
  Tomato__Target_Spot: { en: 'Tomato · Target spot', hi: 'टमाटर · गोल धब्बा' },
  Tomato__Tomato_mosaic_virus: { en: 'Tomato · Mosaic virus', hi: 'टमाटर · मोज़ेक वायरस' },
  Tomato__Tomato_YellowLeaf__Curl_Virus: { en: 'Tomato · Yellow leaf curl virus', hi: 'टमाटर · पीली पत्ती मुड़न वायरस' },
  Tomato_Bacterial_spot: { en: 'Tomato · Bacterial spot', hi: 'टमाटर · जीवाणु धब्बा' },
  Tomato_Early_blight: { en: 'Tomato · Early blight', hi: 'टमाटर · अगेती झुलसा' },
  Tomato_healthy: { en: 'Tomato · Healthy', hi: 'टमाटर · स्वस्थ' },
  Tomato_Late_blight: { en: 'Tomato · Late blight', hi: 'टमाटर · पछेती झुलसा' },
  Tomato_Leaf_Mold: { en: 'Tomato · Leaf mold', hi: 'टमाटर · पत्ती की फफूंद' },
  Tomato_Septoria_leaf_spot: { en: 'Tomato · Septoria leaf spot', hi: 'टमाटर · सेप्टोरिया पत्ती धब्बा' },
  Tomato_Spider_mites_Two_spotted_spider_mite: { en: 'Tomato · Two-spotted spider mite', hi: 'टमाटर · दो धब्बों वाली मकड़ी घुन' },
}

export function diseaseLabel(label, language) {
  return labels[label]?.[language] || label.replace(/_+/g, ' ')
}

export const isHealthy = (label) => /(?:^|_)healthy$/i.test(label)
