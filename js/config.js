/**
 * HTML小游戏平台 - 配置文件
 * 包含所有系统配置常量
 */

// ==================== 管理员凭证配置 ====================
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: '111'
};

// ==================== localStorage键常量 ====================
const STORAGE_KEYS = {
    GAMES: 'gameManager_games',
    LOGIN_STATUS: 'adminLoggedIn',
    USERNAME: 'adminUsername',
    CLOUD_CONFIG: 'cloudServerConfig'
};

// ==================== 游戏分类常量 ====================
const GAME_CATEGORIES = [
    '一年级',
    '二年级',
    '三年级',
    '四年级',
    '五年级',
    '六年级'
];

// ==================== 游戏类型常量 ====================
const GAME_TYPES = {
    LINK: 'link',           // 链接方式
    FILE: 'file',           // 本地文件路径方式
    CLOUD: 'cloud'          // 云服务器方式
};

// ==================== 云服务器配置模板 ====================
const CLOUD_CONFIG_TEMPLATE = {
    uploadApiUrl: '',       // 上传API地址
    deleteApiUrl: '',       // 删除API地址
    apiToken: '',           // API Token（可选）
    maxFileSize: 10 * 1024 * 1024  // 最大文件大小：10MB（字节）
};

// ==================== 文件上传配置 ====================
const FILE_UPLOAD_CONFIG = {
    maxSize: 10 * 1024 * 1024,  // 最大文件大小：10MB
    allowedTypes: ['text/html', 'application/xhtml+xml'],  // 允许的文件类型
    allowedExtensions: ['.html', '.htm']  // 允许的文件扩展名
};

// ==================== 消息提示配置 ====================
const MESSAGE_CONFIG = {
    duration: 3000,  // 消息显示时长（毫秒）
    autoHide: true   // 是否自动隐藏
};

// ==================== 分页配置 ====================
const PAGINATION_CONFIG = {
    pageSize: 10,  // 每页显示数量
    maxButtons: 5  // 最大页码按钮数
};

// ==================== 导出配置对象 ====================
const Config = {
    ADMIN_CREDENTIALS,
    STORAGE_KEYS,
    GAME_CATEGORIES,
    GAME_TYPES,
    CLOUD_CONFIG_TEMPLATE,
    FILE_UPLOAD_CONFIG,
    MESSAGE_CONFIG,
    PAGINATION_CONFIG
};

// 如果在浏览器环境中，将Config挂载到window对象上
if (typeof window !== 'undefined') {
    window.Config = Config;
}
