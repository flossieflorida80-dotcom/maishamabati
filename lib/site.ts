export const site = {
  name: 'Maisha Mabati',
  legalName: 'Maisha Mabati Mills Ltd.',
  tagline: 'Mabati for Life',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://maisha-mabati.com').replace(/\/$/, ''),
  email: 'maishamabatifactory685@gmail.com',
  phones: [
    { label: 'Safaricom', display: '0783 172 015', tel: '+254783172015' },
    { label: 'Airtel', display: '+254 756 020 000', tel: '+254756020000' },
  ],
  additionalPhones: [
    { display: '+254 756 020 169', tel: '+254756020169' },
    { display: '+254 756 020 109', tel: '+254756020109' },
    { display: '+254 756 020 158', tel: '+254756020158' },
    { display: '+254 756 020 117', tel: '+254756020117' },
  ],
  address: {
    line1: 'Head Office, Ruiru Kamiti Road',
    line2: 'Ruiru, Kenya',
    postal: 'P.O. Box 33319-00600, Nairobi',
  },
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Maisha+Mabati+Mills+Ruiru+Kamiti+Road',
}

export const KENYAN_COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa', 'Homa Bay', 'Isiolo',
  'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi', 'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui',
  'Kwale', 'Laikipia', 'Lamu', 'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori',
  'Mombasa', "Murang'a", 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyamira', 'Nyandarua', 'Nyeri',
  'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi', 'Trans Nzoia', 'Turkana',
  'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot',
] as const

export function formatKES(value: number) {
  return `KES ${Math.round(value).toLocaleString('en-KE')}`
}
