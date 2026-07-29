// Browser-side code for TikTok scraping
// This code runs in the browser context, not in Node.js

export const tiktokEvaluateScript = `
function getTextContent(selector) {
    const el = document.querySelector(selector);
    return el?.textContent?.trim() || '';
}

function getNumber(selector) {
    const text = getTextContent(selector);
    const match = text.match(/([\\d.]+)([KMB]?)/);
    if (!match) return 0;
    
    const num = parseFloat(match[1]);
    const suffix = match[2];
    
    if (suffix === 'K') return num * 1000;
    if (suffix === 'M') return num * 1000000;
    if (suffix === 'B') return num * 1000000000;
    return num;
}

return {
    displayName: getTextContent('[data-e2e="user-title"]'),
    bio: getTextContent('[data-e2e="user-bio"]'),
    followers: getNumber('[data-e2e="followers-count"]'),
    following: getNumber('[data-e2e="following-count"]'),
    likes: getNumber('[data-e2e="likes-count"]'),
    isVerified: !!document.querySelector('[data-e2e="user-verified-badge"]'),
};
`;

// Browser-side code for Instagram scraping
export const instagramEvaluateScript = `
function getMeta(property) {
    const meta = document.querySelector(\`meta[property="\${property}"]\`);
    return meta?.getAttribute('content') || '';
}

function getStatFromText(text) {
    const match = text.match(/([\\d,]+)/);
    if (!match) return 0;
    return parseInt(match[1].replace(/,/g, ''));
}

const description = getMeta('og:description');
const title = getMeta('og:title');

const followersMatch = description.match(/([\\d,]+)\\s+Followers/i);
const followingMatch = description.match(/([\\d,]+)\\s+Following/i);
const postsMatch = description.match(/([\\d,]+)\\s+Posts/i);

return {
    displayName: title || '',
    bio: description || '',
    followers: followersMatch ? getStatFromText(followersMatch[1]) : 0,
    following: followingMatch ? getStatFromText(followingMatch[1]) : 0,
    posts: postsMatch ? getStatFromText(postsMatch[1]) : 0,
};
`;
