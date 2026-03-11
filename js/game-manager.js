/**
 * HTML小游戏平台 - 游戏管理模块
 * 提供游戏的添加、删除、查询和管理功能
 */

// ==================== 游戏添加功能 ====================

/**
 * 通过链接方式添加游戏
 * @param {string} name - 游戏名称
 * @param {string} category - 游戏分类
 * @param {string} url - 游戏链接地址
 * @returns {Object} 添加结果 {success: boolean, message: string, game: Object|null}
 */
function addGameByLink(name, category, url) {
    // 验证输入
    if (!name || !category || !url) {
        return {
            success: false,
            message: '请填写所有必填字段',
            game: null
        };
    }

    // 验证URL格式
    if (!isValidUrl(url)) {
        return {
            success: false,
            message: '请输入有效的URL地址',
            game: null
        };
    }

    // 创建游戏对象
    const game = {
        id: generateGameId(),
        name: name.trim(),
        category: category,
        type: Config.GAME_TYPES.LINK,
        url: url.trim(),
        createdAt: new Date().toISOString()
    };

    // 保存游戏
    if (Storage.addGame(game)) {
        return {
            success: true,
            message: '游戏添加成功',
            game: game
        };
    } else {
        return {
            success: false,
            message: '游戏添加失败',
            game: null
        };
    }
}

/**
 * 通过本地文件路径方式添加游戏
 * @param {string} name - 游戏名称
 * @param {string} category - 游戏分类
 * @param {string} filePath - 游戏文件路径
 * @returns {Object} 添加结果 {success: boolean, message: string, game: Object|null}
 */
function addGameByFile(name, category, filePath) {
    // 验证输入
    if (!name || !category || !filePath) {
        return {
            success: false,
            message: '请填写所有必填字段',
            game: null
        };
    }

    // 创建游戏对象
    const game = {
        id: generateGameId(),
        name: name.trim(),
        category: category,
        type: Config.GAME_TYPES.FILE,
        url: filePath.trim(),
        createdAt: new Date().toISOString()
    };

    // 保存游戏
    if (Storage.addGame(game)) {
        return {
            success: true,
            message: '游戏添加成功',
            game: game
        };
    } else {
        return {
            success: false,
            message: '游戏添加失败',
            game: null
        };
    }
}

/**
 * 通过云服务器方式添加游戏
 * @param {string} name - 游戏名称
 * @param {string} category - 游戏分类
 * @param {string} cloudUrl - 云服务器URL
 * @param {string} cloudFileId - 云服务器文件ID
 * @returns {Object} 添加结果 {success: boolean, message: string, game: Object|null}
 */
function addGameByCloud(name, category, cloudUrl, cloudFileId) {
    // 验证输入
    if (!name || !category || !cloudUrl || !cloudFileId) {
        return {
            success: false,
            message: '请填写所有必填字段',
            game: null
        };
    }

    // 创建游戏对象
    const game = {
        id: generateGameId(),
        name: name.trim(),
        category: category,
        type: Config.GAME_TYPES.CLOUD,
        url: cloudUrl.trim(),
        cloudFileId: cloudFileId.trim(),
        createdAt: new Date().toISOString()
    };

    // 保存游戏
    if (Storage.addGame(game)) {
        return {
            success: true,
            message: '游戏添加成功',
            game: game
        };
    } else {
        return {
            success: false,
            message: '游戏添加失败',
            game: null
        };
    }
}

// ==================== 游戏删除功能 ====================

/**
 * 删除游戏
 * @param {string} gameId - 游戏ID
 * @param {Function} cloudDeleteCallback - 云服务器删除回调函数
 * @returns {Object} 删除结果 {success: boolean, message: string}
 */
function deleteGameById(gameId, cloudDeleteCallback = null) {
    // 获取游戏信息
    const game = Storage.getGameById(gameId);
    if (!game) {
        return {
            success: false,
            message: '游戏不存在'
        };
    }

    // 如果是云服务器类型，先删除云服务器文件
    if (game.type === Config.GAME_TYPES.CLOUD && game.cloudFileId && cloudDeleteCallback) {
        try {
            cloudDeleteCallback(game.cloudFileId);
        } catch (error) {
            console.error('删除云服务器文件失败:', error);
            // 即使云服务器删除失败，也继续删除本地记录
        }
    }

    // 删除本地记录
    if (Storage.deleteGame(gameId)) {
        return {
            success: true,
            message: '游戏删除成功'
        };
    } else {
        return {
            success: false,
            message: '游戏删除失败'
        };
    }
}

// ==================== 游戏查询功能 ====================

/**
 * 获取所有游戏
 * @returns {Array} 游戏列表
 */
function getAllGames() {
    return Storage.getGames();
}

/**
 * 根据分类获取游戏
 * @param {string} category - 游戏分类
 * @returns {Array} 游戏列表
 */
function getGamesByCategory(category) {
    const games = Storage.getGames();
    if (!category) {
        return games;
    }
    return games.filter(game => game.category === category);
}

/**
 * 根据类型获取游戏
 * @param {string} type - 游戏类型
 * @returns {Array} 游戏列表
 */
function getGamesByType(type) {
    const games = Storage.getGames();
    return games.filter(game => game.type === type);
}

/**
 * 统计各分类的游戏数量
 * @returns {Object} 分类统计对象 {分类名: 数量}
 */
function getCategoryStats() {
    const games = Storage.getGames();
    const stats = {};

    // 初始化所有分类为0
    Config.GAME_CATEGORIES.forEach(category => {
        stats[category] = 0;
    });

    // 统计每个分类的游戏数量
    games.forEach(game => {
        if (stats[game.category] !== undefined) {
            stats[game.category]++;
        }
    });

    return stats;
}

// ==================== 工具函数 ====================

/**
 * 生成游戏ID
 * @returns {string} 游戏ID
 */
function generateGameId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

/**
 * 验证URL格式
 * @param {string} url - URL地址
 * @returns {boolean} 是否有效
 */
function isValidUrl(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (error) {
        return false;
    }
}

/**
 * HTML转义，防止XSS攻击
 * @param {string} text - 要转义的文本
 * @returns {string} 转义后的文本
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 格式化日期时间
 * @param {string} isoString - ISO格式的时间字符串
 * @returns {string} 格式化后的日期时间
 */
function formatDateTime(isoString) {
    try {
        const date = new Date(isoString);
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (error) {
        return isoString;
    }
}

/**
 * 获取游戏类型的显示名称
 * @param {string} type - 游戏类型
 * @returns {string} 显示名称
 */
function getGameTypeName(type) {
    switch (type) {
        case Config.GAME_TYPES.LINK:
            return '链接';
        case Config.GAME_TYPES.FILE:
            return '本地文件';
        case Config.GAME_TYPES.CLOUD:
            return '云服务器';
        default:
            return '未知';
    }
}

/**
 * 获取游戏类型的标签样式类
 * @param {string} type - 游戏类型
 * @returns {string} 标签样式类
 */
function getGameTypeTagClass(type) {
    switch (type) {
        case Config.GAME_TYPES.LINK:
            return 'tag-success';
        case Config.GAME_TYPES.FILE:
            return 'tag-success';
        case Config.GAME_TYPES.CLOUD:
            return 'tag-info';
        default:
            return 'tag-primary';
    }
}

// ==================== 导出模块 ====================
const GameManager = {
    // 游戏添加功能
    addGameByLink,
    addGameByFile,
    addGameByCloud,
    // 游戏删除功能
    deleteGameById,
    // 游戏查询功能
    getAllGames,
    getGamesByCategory,
    getGamesByType,
    getCategoryStats,
    // 工具函数
    generateGameId,
    isValidUrl,
    escapeHtml,
    formatDateTime,
    getGameTypeName,
    getGameTypeTagClass
};

// 如果在浏览器环境中，将GameManager挂载到window对象上
if (typeof window !== 'undefined') {
    window.GameManager = GameManager;
}
