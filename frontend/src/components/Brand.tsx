import { useTranslation } from 'react-i18next'
import { cx } from './ui'

const LIME = '#d4f36b'
const FOREST = '#133b29'

/* Horn-shaped "u" (font units, baseline at y=0): the stems sweep up and out
   into a pair of cattle horns. It is the one custom letter in the wordmark
   and, on its own, the app tile and favicon. */
const HORN_U = 'M-16 -690C44 -630 44 -530 44 -440V-215C44 -70 150 12 294 12C438 12 544 -70 544 -215V-440C544 -530 544 -630 604 -690C478 -650 394 -570 394 -450V-227C394 -160 350 -123 294 -123C238 -123 194 -160 194 -227V-450C194 -570 110 -650 -16 -690Z'

/** App-tile mark: the horned "u" on the forest-green square. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cx('shrink-0', className)} aria-hidden="true">
      <rect width="512" height="512" rx="120" fill={FOREST} />
      <path transform="translate(76 430) scale(.6)" d={HORN_U} fill={LIME} />
    </svg>
  )
}

/**
 * The FugaRahisi wordmark, drawn as outlines (Plus Jakarta Sans ExtraBold with
 * a custom horned "u"), so it renders the same everywhere without the font.
 * "fuga" (rear livestock) is the strong half, "rahisi" (easy) the light one.
 * `light` is for dark backgrounds.
 */
export function Logo({ className, light }: { className?: string; light?: boolean }) {
  const { t } = useTranslation()
  return (
    <div className={cx('flex items-center', className)}>
      <svg viewBox="-20 -760 4723 1000" className="h-8 w-auto" role="img" aria-label={t('app.name')}>
        <g fill={light ? '#ffffff' : FOREST}>
          <path transform="translate(0 0)" d="M121 0V-416H29V-546H121V-554Q121 -619 146.5 -664.0Q172 -709 220.0 -733.0Q268 -757 336 -757Q349 -757 364.0 -755.5Q379 -754 389 -752V-624Q379 -626 371.5 -626.5Q364 -627 356 -627Q314 -627 292.5 -608.5Q271 -590 271 -554V-546H388V-416H271V0Z" />
          <path transform="translate(392 0)" d={HORN_U} />
          <path transform="translate(973 0)" d="M323 220Q260 220 206.0 199.0Q152 178 113.5 140.5Q75 103 58 52L197 3Q208 41 242.0 63.0Q276 85 323 85Q360 85 387.0 71.5Q414 58 428.5 32.0Q443 6 443 -29V-154L472 -118Q444 -72 400.0 -49.5Q356 -27 297 -27Q221 -27 161.0 -61.5Q101 -96 67.0 -156.5Q33 -217 33 -294Q33 -371 67.0 -430.5Q101 -490 160.0 -524.0Q219 -558 294 -558Q353 -558 397.0 -534.5Q441 -511 472 -463L453 -427V-546H593V-29Q593 43 558.0 99.5Q523 156 462.5 188.0Q402 220 323 220ZM318 -163Q356 -163 384.0 -179.0Q412 -195 427.5 -224.0Q443 -253 443 -292Q443 -331 427.0 -360.5Q411 -390 383.0 -406.5Q355 -423 318 -423Q280 -423 250.5 -406.5Q221 -390 204.5 -360.5Q188 -331 188 -292Q188 -254 204.5 -225.0Q221 -196 250.5 -179.5Q280 -163 318 -163Z" />
          <path transform="translate(1603 0)" d="M224 12Q165 12 122.0 -7.0Q79 -26 56.0 -61.5Q33 -97 33 -146Q33 -192 54.0 -227.5Q75 -263 118.5 -287.0Q162 -311 227 -321L394 -348V-238L254 -213Q222 -207 205.0 -192.5Q188 -178 188 -151Q188 -126 207.0 -112.0Q226 -98 254 -98Q291 -98 319.0 -114.0Q347 -130 362.5 -157.5Q378 -185 378 -218V-360Q378 -391 353.5 -412.0Q329 -433 287 -433Q247 -433 216.5 -411.0Q186 -389 172 -353L52 -410Q68 -456 103.0 -489.0Q138 -522 187.0 -540.0Q236 -558 294 -558Q363 -558 416.0 -533.0Q469 -508 498.5 -463.5Q528 -419 528 -360V0H388V-88L422 -94Q398 -58 369.0 -34.5Q340 -11 304.0 0.5Q268 12 224 12Z" />
        </g>
        <g fill={light ? LIME : '#3f8f5f'}>
          <path transform="translate(2168 0)" d="M55 0V-546H195V-415L185 -434Q203 -503 244.5 -527.5Q286 -552 343 -552H375V-422H328Q273 -422 239.0 -388.5Q205 -355 205 -294V0Z" />
          <path transform="translate(2536 0)" d="M224 12Q165 12 122.0 -7.0Q79 -26 56.0 -61.5Q33 -97 33 -146Q33 -192 54.0 -227.5Q75 -263 118.5 -287.0Q162 -311 227 -321L394 -348V-238L254 -213Q222 -207 205.0 -192.5Q188 -178 188 -151Q188 -126 207.0 -112.0Q226 -98 254 -98Q291 -98 319.0 -114.0Q347 -130 362.5 -157.5Q378 -185 378 -218V-360Q378 -391 353.5 -412.0Q329 -433 287 -433Q247 -433 216.5 -411.0Q186 -389 172 -353L52 -410Q68 -456 103.0 -489.0Q138 -522 187.0 -540.0Q236 -558 294 -558Q363 -558 416.0 -533.0Q469 -508 498.5 -463.5Q528 -419 528 -360V0H388V-88L422 -94Q398 -58 369.0 -34.5Q340 -11 304.0 0.5Q268 12 224 12Z" />
          <path transform="translate(3101 0)" d="M55 0V-757H205V-438L187 -462Q206 -511 248.5 -534.5Q291 -558 348 -558Q410 -558 456.5 -532.0Q503 -506 529.0 -459.5Q555 -413 555 -351V0H405V-319Q405 -351 392.5 -374.0Q380 -397 357.5 -410.0Q335 -423 305 -423Q276 -423 253.0 -410.0Q230 -397 217.5 -374.0Q205 -351 205 -319V0Z" />
          <path transform="translate(3682 0)" d="M55 0V-546H205V0ZM55 -595V-745H205V-595Z" />
          <path transform="translate(3924 0)" d="M269 12Q179 12 112.5 -30.5Q46 -73 22 -145L132 -197Q153 -153 189.0 -128.0Q225 -103 269 -103Q301 -103 318.0 -116.0Q335 -129 335 -152Q335 -164 329.0 -172.5Q323 -181 311.0 -188.0Q299 -195 281 -200L188 -226Q121 -245 85.0 -287.5Q49 -330 49 -388Q49 -439 75.0 -477.0Q101 -515 148.0 -536.5Q195 -558 256 -558Q336 -558 396.5 -520.5Q457 -483 482 -415L371 -363Q359 -397 327.5 -417.5Q296 -438 256 -438Q227 -438 210.5 -426.0Q194 -414 194 -393Q194 -382 200.0 -373.0Q206 -364 219.5 -357.0Q233 -350 253 -344L340 -318Q408 -298 444.0 -257.5Q480 -217 480 -158Q480 -107 453.5 -69.0Q427 -31 380.0 -9.5Q333 12 269 12Z" />
          <path transform="translate(4421 0)" d="M55 0V-546H205V0ZM55 -595V-745H205V-595Z" />
        </g>
      </svg>
    </div>
  )
}
