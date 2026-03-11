/**
 * HTML小游戏平台 - 存储管理模块
 * 提供localStorage操作的封装函数
 */

// ==================== 游戏数据管理 ====================

/**
 * 获取所有游戏
 * @returns {Array} 游戏列表数组
 */
function getGames() {
    try {
        const data = localStorage.getItem(Config.STORAGE_KEYS.GAMES);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('获取游戏列表失败:', error);
        return [];
    }
}

/**
 * 保存游戏列表
 * @param {Array} games - 游戏列表数组
 * @returns {boolean} 保存是否成功
 */
function saveGames(games) {
    try {
        localStorage.setItem(Config.STORAGE_KEYS.GAMES, JSON.stringify(games));
        return true;
    } catch (error) {
        console.error('保存游戏列表失败:', error);
        return false;
    }
}

/**
 * 根据ID获取游戏
 * @param {string} id - 游戏ID
 * @returns {Object|null} 游戏对象，未找到返回null
 */
function getGameById(id) {
    try {
        const games = getGames();
        return games.find(game => game.id === id) || null;
    } catch (error) {
        console.error('获取游戏失败:', error);
        return null;
    }
}

/**
 * 添加游戏
 * @param {Object} game - 游戏对象
 * @returns {boolean} 添加是否成功
 */
function addGame(game) {
    try {
        const games = getGames();
        games.push(game);
        return saveGames(games);
    } catch (error) {
        console.error('添加游戏失败:', error);
        return false;
    }
}

/**
 * 更新游戏
 * @param {string} id - 游戏ID
 * @param {Object} updatedGame - 更新后的游戏对象
 * @returns {boolean} 更新是否成功
 */
function updateGame(id, updatedGame) {
    try {
        const games = getGames();
        const index = games.findIndex(game => game.id === id);
        if (index !== -1) {
            games[index] = updatedGame;
            return saveGames(games);
        }
        return false;
    } catch (error) {
        console.error('更新游戏失败:', error);
        return false;
    }
}

/**
 * 删除游戏
 * @param {string} id - 游戏ID
 * @returns {boolean} 删除是否成功
 */
function deleteGame(id) {
    try {
        const games = getGames();
        const filteredGames = games.filter(game => game.id !== id);
        return saveGames(filteredGames);
    } catch (error) {
        console.error('删除游戏失败:', error);
        return false;
    }
}

// ==================== 登录状态管理 ====================

/**
 * 获取登录状态
 * @returns {boolean} 是否已登录
 */
function getLoginStatus() {
    try {
        return localStorage.getItem(Config.STORAGE_KEYS.LOGIN_STATUS) === 'true';
    } catch (error) {
        console.error('获取登录状态失败:', error);
        return false;
    }
}

/**
 * 设置登录状态
 * @param {boolean} status - 登录状态
 * @returns {boolean} 设置是否成功
 */
function setLoginStatus(status) {
    try {
        localStorage.setItem(Config.STORAGE_KEYS.LOGIN_STATUS, status ? 'true' : 'false');
        return true;
    } catch (error) {
        console.error('设置登录状态失败:', error);
        return false;
    }
}

/**
 * 获取用户名
 * @returns {string} 用户名
 */
function getUsername() {
    try {
        return localStorage.getItem(Config.STORAGE_KEYS.USERNAME) || '';
    } catch (error) {
        console.error('获取用户名失败:', error);
        return '';
    }
}

/**
 * 设置用户名
 * @param {string} username - 用户名
 * @returns {boolean} 设置是否成功
 */
function setUsername(username) {
    try {
        localStorage.setItem(Config.STORAGE_KEYS.USERNAME, username);
        return true;
    } catch (error) {
        console.error('设置用户名失败:', error);
        return false;
    }
}

// ==================== 云服务器配置管理 ====================

/**
 * 获取云服务器配置
 * @returns {Object} 云服务器配置对象
 */
function getCloudConfig() {
    try {
        const data = localStorage.getItem(Config.STORAGE_KEYS.CLOUD_CONFIG);
        if (data) {
            return JSON.parse(data);
        }
        return { ...Config.CLOUD_CONFIG_TEMPLATE };
    } catch (error) {
        console.error('获取云服务器配置失败:', error);
        return { ...Config.CLOUD_CONFIG_TEMPLATE };
    }
}

/**
 * 设置云服务器配置
 * @param {Object} config - 云服务器配置对象
 * @returns {boolean} 设置是否成功
 */
function setCloudConfig(config) {
    try {
        localStorage.setItem(Config.STORAGE_KEYS.CLOUD_CONFIG, JSON.stringify(config));
        return true;
    } catch (error) {
        console.error('设置云服务器配置失败:', error);
        return false;
    }
}

/**
 * 清除云服务器配置
 * @returns {boolean} 清除是否成功
 */
function clearCloudConfig() {
    try {
        localStorage.removeItem(Config.STORAGE_KEYS.CLOUD_CONFIG);
        return true;
    } catch (error) {
        console.error('清除云服务器配置失败:', error);
        return false;
    }
}

// ==================== 工具函数 ====================

/**
 * 清空所有数据（慎用）
 * @returns {boolean} 清空是否成功
 */
function clearAllData() {
    try {
        Object.values(Config.STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        return true;
    } catch (error) {
        console.error('清空所有数据失败:', error);
        return false;
    }
}

/**
 * 导出所有数据（用于备份）
 * @returns {Object} 所有数据的对象
 */
function exportAllData() {
    try {
        const data = {};
        Object.values(Config.STORAGE_KEYS).forEach(key => {
            const value = localStorage.getItem(key);
            if (value) {
                data[key] = JSON.parse(value);
            }
        });
        return data;
    } catch (error) {
        console.error('导出数据失败:', error);
        return {};
    }
}

/**
 * 导入数据（用于恢复）
 * @param {Object} data - 数据对象
 * @returns {boolean} 导入是否成功
 */
function importData(data) {
    try {
        Object.keys(data).forEach(key => {
            localStorage.setItem(key, JSON.stringify(data[key]));
        });
        return true;
    } catch (error) {
        console.error('导入数据失败:', error);
        return false;
    }
}

// ==================== 导出模块 ====================
const Storage = {
    // 游戏数据管理
    getGames,
    saveGames,
    getGameById,
    addGame,
    updateGame,
    deleteGame,
    // 登录状态管理
    getLoginStatus,
    setLoginStatus,
    getUsername,
    setUsername,
    // 云服务器配置管理
    getCloudConfig,
    setCloudConfig,
    clearCloudConfig,
    // 工具函数
    clearAllData,
    exportAllData,
    importData
};

// 如果在浏览器环境中，将Storage挂载到window对象上
if (typeof window !== 'undefined') {
    window.Storage = Storage;
}
