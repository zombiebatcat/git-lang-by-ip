import http from 'http';
import geoip from 'geoip-lite';

const cache = new Map();

const countryToLanguage = {
  CN: 'zh-CN', HK: 'zh-HK', TW: 'zh-TW', MO: 'zh-MO',
  JP: 'ja-JP', KR: 'ko-KR', MN: 'mn-MN',
  TH: 'th-TH', SG: 'en-SG', MY: 'ms-MY', ID: 'id-ID',
  BN: 'ms-BN', PH: 'en-PH', VN: 'vi-VN', KH: 'km-KH',
  LA: 'lo-LA', MM: 'my-MM', NP: 'ne-NP', BT: 'dz-BT',
  AE: 'ar-AE', SA: 'ar-SA', EG: 'ar-EG', MA: 'ar-MA',
  TN: 'ar-TN', DZ: 'ar-DZ', LY: 'ar-LY', IQ: 'ar-IQ',
  JO: 'ar-JO', KW: 'ar-KW', QA: 'ar-QA', BH: 'ar-BH',
  OM: 'ar-OM', YE: 'ar-YE', SY: 'ar-SY', SD: 'ar-SD',
  IL: 'he-IL', TR: 'tr-TR', IR: 'fa-IR', PK: 'ur-PK',
  AF: 'ps-AF', BD: 'bn-BD', IN: 'hi-IN', LK: 'si-LK',
  MV: 'dv-MV',
  GB: 'en-GB', US: 'en-US', CA: 'en-CA', AU: 'en-AU',
  NZ: 'en-NZ', IE: 'en-IE', ZA: 'en-ZA', NG: 'en-NG',
  KE: 'en-KE', GH: 'en-GH', TZ: 'en-TZ', UG: 'en-UG',
  ET: 'am-ET', ZW: 'en-ZW', ZM: 'en-ZM', MW: 'en-MW',
  BW: 'en-BW', NA: 'en-NA', FJ: 'en-FJ', PG: 'en-PG',
  WS: 'en-WS', SB: 'en-SB', VU: 'en-VU', PW: 'en-PW',
  MH: 'en-MH', FM: 'en-FM', NR: 'en-NR', TO: 'en-TO',
  KI: 'en-KI', TV: 'en-TV', NU: 'en-NU',
  FR: 'fr-FR', BE: 'nl-BE', CH: 'de-CH', LU: 'fr-LU',
  MC: 'fr-MC', CI: 'fr-CI', SN: 'fr-SN', ML: 'fr-ML',
  BF: 'fr-BF', NE: 'fr-NE', TG: 'fr-TG', BJ: 'fr-BJ',
  GW: 'pt-GW', AO: 'pt-AO', MZ: 'pt-MZ', GQ: 'es-GQ',
  ST: 'pt-ST', CG: 'fr-CG', CD: 'fr-CD', GA: 'fr-GA',
  CM: 'fr-CM', TD: 'fr-TD', CF: 'fr-CF', KM: 'ar-KM',
  DJ: 'fr-DJ', ER: 'ti-ER', SO: 'so-SO', RW: 'rw-RW',
  BI: 'fr-BI', MU: 'en-MU', SC: 'en-SC', MG: 'mg-MG',
  YT: 'fr-YT', RE: 'fr-RE',
  DE: 'de-DE', AT: 'de-AT', LI: 'de-LI', NL: 'nl-NL',
  SR: 'nl-SR',
  ES: 'es-ES', MX: 'es-MX', AR: 'es-AR', CO: 'es-CO',
  PE: 'es-PE', CL: 'es-CL', VE: 'es-VE', EC: 'es-EC',
  BO: 'es-BO', PY: 'es-PY', UY: 'es-UY', GT: 'es-GT',
  HN: 'es-HN', SV: 'es-SV', NI: 'es-NI', CR: 'es-CR',
  PA: 'es-PA', DO: 'es-DO', CU: 'es-CU', PR: 'es-PR',
  PT: 'pt-PT', BR: 'pt-BR', GY: 'en-GY',
  AW: 'nl-AW', CW: 'nl-CW', SX: 'nl-SX', BQ: 'nl-BQ',
  IT: 'it-IT', SM: 'it-SM', VA: 'it-VA',
  RU: 'ru-RU', UA: 'uk-UA', BY: 'be-BY', KZ: 'kk-KZ',
  UZ: 'uz-UZ', KG: 'ky-KG', TJ: 'tg-TJ', TM: 'tk-TM',
  AZ: 'az-AZ', GE: 'ka-GE', AM: 'hy-AM',
  PL: 'pl-PL', CZ: 'cs-CZ', SK: 'sk-SK', HU: 'hu-HU',
  RO: 'ro-RO', BG: 'bg-BG', RS: 'sr-RS', HR: 'hr-HR',
  SI: 'sl-SI', BA: 'bs-BA', ME: 'sr-ME', MK: 'mk-MK',
  AL: 'sq-AL', GR: 'el-GR', MT: 'mt-MT', CY: 'el-CY',
  SE: 'sv-SE', NO: 'nb-NO', DK: 'da-DK', FI: 'fi-FI',
  IS: 'is-IS', FO: 'fo-FO', GL: 'kl-GL', AX: 'sv-AX',
  SJ: 'nb-SJ',
  JM: 'en-JM', HT: 'fr-HT', TT: 'en-TT', BB: 'en-BB',
  BS: 'en-BS', BZ: 'en-BZ', AG: 'en-AG', DM: 'en-DM',
  KN: 'en-KN', LC: 'en-LC', GD: 'en-GD', VC: 'en-VC',
  MS: 'en-MS', AI: 'en-AI', VG: 'en-VG', VI: 'en-VI',
  TC: 'en-TC', KY: 'en-KY', BM: 'en-BM', GP: 'fr-GP',
  MQ: 'fr-MQ', GF: 'fr-GF', BL: 'fr-BL', MF: 'fr-MF',
  PM: 'fr-PM',
  PN: 'en-PN', TK: 'en-TK', WF: 'fr-WF', NC: 'fr-NC',
  PF: 'fr-PF',
  EH: 'ar-EH', XK: 'sq-XK', TA: 'en-TA',
  MD: 'ro-MD', AM: 'hy-AM', CY: 'el-CY',
};

const countryToTimezone = {
  CN: 'Asia/Shanghai', HK: 'Asia/Hong_Kong', TW: 'Asia/Taipei', MO: 'Asia/Macau',
  JP: 'Asia/Tokyo', KR: 'Asia/Seoul', MN: 'Asia/Ulaanbaatar',
  TH: 'Asia/Bangkok', SG: 'Asia/Singapore', MY: 'Asia/Kuala_Lumpur', ID: 'Asia/Jakarta',
  BN: 'Asia/Brunei', PH: 'Asia/Manila', VN: 'Asia/Ho_Chi_Minh', KH: 'Asia/Phnom_Penh',
  LA: 'Asia/Vientiane', MM: 'Asia/Yangon', NP: 'Asia/Kathmandu', BT: 'Asia/Thimphu',
  AE: 'Asia/Dubai', SA: 'Asia/Riyadh', EG: 'Africa/Cairo', MA: 'Africa/Casablanca',
  TN: 'Africa/Tunis', DZ: 'Africa/Algiers', LY: 'Africa/Tripoli', IQ: 'Asia/Baghdad',
  JO: 'Asia/Amman', KW: 'Asia/Kuwait', QA: 'Asia/Qatar', BH: 'Asia/Manama',
  OM: 'Asia/Muscat', YE: 'Asia/Aden', SY: 'Asia/Damascus', SD: 'Africa/Khartoum',
  IL: 'Asia/Jerusalem', TR: 'Europe/Istanbul', IR: 'Asia/Tehran', PK: 'Asia/Karachi',
  AF: 'Asia/Kabul', BD: 'Asia/Dhaka', IN: 'Asia/Kolkata', LK: 'Asia/Colombo',
  MV: 'Indian/Maldives',
  GB: 'Europe/London', US: 'America/New_York', CA: 'America/Toronto', AU: 'Australia/Sydney',
  NZ: 'Pacific/Auckland', IE: 'Europe/Dublin', ZA: 'Africa/Johannesburg', NG: 'Africa/Lagos',
  KE: 'Africa/Nairobi', GH: 'Africa/Accra', TZ: 'Africa/Dar_es_Salaam', UG: 'Africa/Kampala',
  ET: 'Africa/Addis_Ababa', ZW: 'Africa/Harare', ZM: 'Africa/Lusaka', MW: 'Africa/Blantyre',
  BW: 'Africa/Gaborone', NA: 'Africa/Windhoek', FJ: 'Pacific/Fiji', PG: 'Pacific/Port_Moresby',
  WS: 'Pacific/Apia', SB: 'Pacific/Guadalcanal', VU: 'Pacific/Efate', PW: 'Pacific/Palau',
  MH: 'Pacific/Majuro', FM: 'Pacific/Pohnpei', NR: 'Pacific/Nauru', TO: 'Pacific/Tongatapu',
  KI: 'Pacific/Tarawa', TV: 'Pacific/Funafuti', NU: 'Pacific/Niue',
  FR: 'Europe/Paris', BE: 'Europe/Brussels', CH: 'Europe/Zurich', LU: 'Europe/Luxembourg',
  MC: 'Europe/Monaco', CI: 'Africa/Abidjan', SN: 'Africa/Dakar', ML: 'Africa/Bamako',
  BF: 'Africa/Ouagadougou', NE: 'Africa/Niamey', TG: 'Africa/Lome', BJ: 'Africa/Porto-Novo',
  GW: 'Africa/Bissau', AO: 'Africa/Luanda', MZ: 'Africa/Maputo', GQ: 'Africa/Malabo',
  ST: 'Africa/Sao_Tome', CG: 'Africa/Brazzaville', CD: 'Africa/Kinshasa',
  GA: 'Africa/Libreville', CM: 'Africa/Douala', TD: 'Africa/Ndjamena', CF: 'Africa/Bangui',
  KM: 'Indian/Comoro', DJ: 'Africa/Djibouti', ER: 'Africa/Asmara', SO: 'Africa/Mogadishu',
  RW: 'Africa/Kigali', BI: 'Africa/Bujumbura', MU: 'Indian/Mauritius', SC: 'Indian/Mahe',
  MG: 'Indian/Antananarivo', YT: 'Indian/Mayotte', RE: 'Indian/Reunion',
  DE: 'Europe/Berlin', AT: 'Europe/Vienna', LI: 'Europe/Vaduz', NL: 'Europe/Amsterdam',
  SR: 'America/Paramaribo', AW: 'America/Aruba', CW: 'America/Curacao', SX: 'America/Lower_Princes',
  BQ: 'America/Kralendijk',
  ES: 'Europe/Madrid', MX: 'America/Mexico_City', AR: 'America/Argentina/Buenos_Aires',
  CO: 'America/Bogota', PE: 'America/Lima', CL: 'America/Santiago', VE: 'America/Caracas',
  EC: 'America/Guayaquil', BO: 'America/La_Paz', PY: 'America/Asuncion', UY: 'America/Montevideo',
  GT: 'America/Guatemala', HN: 'America/Tegucigalpa', SV: 'America/El_Salvador',
  NI: 'America/Managua', CR: 'America/Costa_Rica', PA: 'America/Panama',
  DO: 'America/Santo_Domingo', CU: 'America/Havana', PR: 'America/Puerto_Rico',
  PT: 'Europe/Lisbon', BR: 'America/Sao_Paulo', GY: 'America/Guyana',
  IT: 'Europe/Rome', SM: 'Europe/San_Marino', VA: 'Europe/Vatican',
  RU: 'Europe/Moscow', UA: 'Europe/Kyiv', BY: 'Europe/Minsk', KZ: 'Asia/Almaty',
  UZ: 'Asia/Tashkent', KG: 'Asia/Bishkek', TJ: 'Asia/Dushanbe', TM: 'Asia/Ashgabat',
  AZ: 'Asia/Baku', GE: 'Asia/Tbilisi', AM: 'Asia/Yerevan',
  PL: 'Europe/Warsaw', CZ: 'Europe/Prague', SK: 'Europe/Bratislava', HU: 'Europe/Budapest',
  RO: 'Europe/Bucharest', BG: 'Europe/Sofia', RS: 'Europe/Belgrade', HR: 'Europe/Zagreb',
  SI: 'Europe/Ljubljana', BA: 'Europe/Sarajevo', ME: 'Europe/Podgorica', MK: 'Europe/Skopje',
  AL: 'Europe/Tirane', GR: 'Europe/Athens', MT: 'Europe/Malta', CY: 'Asia/Nicosia',
  SE: 'Europe/Stockholm', NO: 'Europe/Oslo', DK: 'Europe/Copenhagen', FI: 'Europe/Helsinki',
  IS: 'Atlantic/Reykjavik', FO: 'Atlantic/Faroe', GL: 'America/Godthab', AX: 'Europe/Mariehamn',
  SJ: 'Arctic/Longyearbyen',
  JM: 'America/Jamaica', HT: 'America/Port-au-Prince', TT: 'America/Port_of_Spain',
  BB: 'America/Barbados', BS: 'America/Nassau', BZ: 'America/Belize',
  AG: 'America/Antigua', DM: 'America/Dominica', KN: 'America/St_Kitts',
  LC: 'America/St_Lucia', GD: 'America/Grenada', VC: 'America/St_Vincent',
  MS: 'America/Montserrat', AI: 'America/Anguilla', VG: 'America/Tortola',
  VI: 'America/St_Thomas', TC: 'America/Grand_Turk', KY: 'America/Cayman',
  BM: 'Atlantic/Bermuda', GP: 'America/Guadeloupe', MQ: 'America/Martinique',
  GF: 'America/Cayenne', BL: 'America/St_Barthelemy', MF: 'America/Marigot',
  PM: 'America/Miquelon',
  PN: 'Pacific/Pitcairn', TK: 'Pacific/Fakaofo', WF: 'Pacific/Wallis',
  NC: 'Pacific/Noumea', PF: 'Pacific/Tahiti',
  EH: 'Africa/El_Aaiun', XK: 'Europe/Belgrade', TA: 'Atlantic/South_Georgia',
  MD: 'Europe/Chisinau',
};

function inferLanguage(country) {
  if (countryToLanguage[country]) {
    return countryToLanguage[country];
  }
  return 'en-US';
}

function inferTimezone(country) {
  return countryToTimezone[country] || 'UTC';
}

function inferFromCountry(country) {
  return {
    timezone: inferTimezone(country),
    language: inferLanguage(country),
  };
}

function getLocationByIP(ip) {
  if (cache.has(ip)) {
    return Promise.resolve(cache.get(ip));
  }

  const geo = geoip.lookup(ip);

  if (geo && geo.country) {
    const result = inferFromCountry(geo.country);
    cache.set(ip, result);
    return Promise.resolve(result);
  }

  return new Promise((resolve, reject) => {
    const url = `http://ip-api.com/json/${ip}?fields=status,countryCode,timezone,query`;
    
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.status !== 'success') {
            reject(new Error('IP lookup failed'));
            return;
          }
          const country = json.countryCode;
          const result = inferFromCountry(country);
          result.isOnline = true;
          cache.set(ip, result);
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

export { getLocationByIP };
