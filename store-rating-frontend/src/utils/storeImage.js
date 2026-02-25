/**
 * Returns a relevant, unique Unsplash image URL based on the store name.
 * Each category has multiple images; a name-hash picks among them so
 * two stores of the same type still show different pictures.
 */

const KEYWORD_IMAGES = [
    {
        keywords: ['vegetable', 'veggie', 'farm', 'fresh', 'organic'],
        urls: [
            'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['grocery', 'provision', 'general', 'namma'],
        urls: [
            'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['electronic', 'mobile', 'phone', 'laptop', 'tech', 'computer', 'gadget'],
        urls: [
            'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1588508065123-287b28e013da?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['silk', 'saree', 'textile', 'chamundi', 'kaveri'],
        urls: [
            'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['garment', 'fashion', 'boutique', 'cloth', 'wear', 'dress'],
        urls: [
            'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['handloom', 'khadi', 'weav'],
        urls: [
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1544441893-675973e31985?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['coffee', 'plantation', 'estate', 'malnad', 'kodagu'],
        urls: [
            'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1509785307050-d4066910ec1e?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['tea', 'cafe'],
        urls: [
            'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['bakery', 'bread', 'cake', 'biscuit'],
        urls: [
            'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['sweet', 'pak', 'pedha', 'halwa', 'mithai', 'confectionery', 'delight'],
        urls: [
            'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1571506165871-ee72a35bc9d4?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['tiffin', 'hotel', 'restaurant', 'food', 'dine', 'udupi', 'brahmin'],
        urls: [
            'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['pharmacy', 'medical', 'medicine', 'health', 'drug', 'clinic'],
        urls: [
            'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1563213126-a4273aed2016?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['handicraft', 'souvenir', 'craft', 'cauvery', 'tulu'],
        urls: [
            'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['heritage', 'decor', 'gallery', 'art', 'lamp', 'works', 'gift'],
        urls: [
            'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1580130944950-e61e3e29e5cd?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['sandalwood', 'incense', 'agarbatti', 'mysore'],
        urls: [
            'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['fish', 'seafood', 'coastal', 'prawn', 'crab', 'dakshina', 'marine'],
        urls: [
            'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['hardware', 'iron', 'steel', 'bellary', 'tool', 'nut', 'bolt'],
        urls: [
            'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['electrical', 'wire', 'switch', 'hubli', 'light', 'fan'],
        urls: [
            'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['tile', 'ceramic', 'mangalore', 'floor', 'marble'],
        urls: [
            'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&auto=format&fit=crop&q=70',
        ],
    },
    {
        keywords: ['spice', 'masala', 'chilli', 'pepper', 'herb', 'north karnataka'],
        urls: [
            'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=600&auto=format&fit=crop&q=70',
            'https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=600&auto=format&fit=crop&q=70',
        ],
    },
];

// Generic fallback images (cycling by hash so even fallbacks differ)
const FALLBACK_IMAGES = [
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=70',
    'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=600&auto=format&fit=crop&q=70',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=70',
    'https://images.unsplash.com/photo-1567958451986-2de427a4a0be?w=600&auto=format&fit=crop&q=70',
];

/** Simple deterministic hash: sum of char codes */
function nameHash(name) {
    return name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
}

/**
 * @param {string} storeName - The full store name
 * @returns {string} A relevant, unique Unsplash image URL
 */
export function getStoreImage(storeName = '') {
    const lower = storeName.toLowerCase();
    const hash = nameHash(storeName);

    for (const { keywords, urls } of KEYWORD_IMAGES) {
        if (keywords.some((kw) => lower.includes(kw))) {
            return urls[hash % urls.length];
        }
    }

    // Fallback: cycle through generic store images
    return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}
