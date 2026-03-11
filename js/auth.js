/**
 * HTML小游戏平台 - 认证管理模块
 * 提供管理员登录、登出和权限验证功能
 */

// ==================== 登录功能 ====================

/**
 * 验证用户凭证
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {boolean} 验证是否成功
 */
function validateCredentials(username, password) {
    return username === Config.ADMIN_CREDENTIALS.username &&
           password === Config.ADMIN_CREDENTIALS.password;
}

/**
 * 管理员登录
 * @param {string} username - 用户名
 * @param {string} password - 密码
 * @returns {Object} 登录结果 {success: boolean, message: string}
 */
function login(username, password) {
    if (!username || !password) {
        return {
            success: false,
            message: '请输入用户名和密码'
        };
    }

    if (validateCredentials(username, password)) {
        // 保存登录状态
        Storage.setLoginStatus(true);
        Storage.setUsername(username);

        return {
            success: true,
            message: '登录成功'
        };
    } else {
        return {
            success: false,
            message: '用户名或密码错误'
        };
    }
}

/**
 * 管理员登出
 * @returns {boolean} 登出是否成功
 */
function logout() {
    try {
        Storage.setLoginStatus(false);
        Storage.setUsername('');
        return true;
    } catch (error) {
        console.error('登出失败:', error);
        return false;
    }
}

/**
 * 检查登录状态
 * @returns {boolean} 是否已登录
 */
function isLoggedIn() {
    return Storage.getLoginStatus();
}

/**
 * 获取当前登录用户名
 * @returns {string} 用户名
 */
function getCurrentUser() {
    return Storage.getUsername();
}

// ==================== 权限验证 ====================

/**
 * 验证是否已登录，未登录则跳转到登录页面
 * @returns {boolean} 是否已通过验证
 */
function requireAuth() {
    if (!isLoggedIn()) {
        // 显示登录弹窗
        showLoginModal();
        return false;
    }
    return true;
}

/**
 * 显示登录弹窗
 */
function showLoginModal() {
    const loginModal = document.getElementById('loginModal');
    const mainContent = document.getElementById('mainContent');

    if (loginModal) {
        loginModal.classList.add('active');
    }

    if (mainContent) {
        mainContent.style.display = 'none';
    }
}

/**
 * 隐藏登录弹窗
 */
function hideLoginModal() {
    const loginModal = document.getElementById('loginModal');
    const mainContent = document.getElementById('mainContent');

    if (loginModal) {
        loginModal.classList.remove('active');
    }

    if (mainContent) {
        mainContent.style.display = 'block';
    }
}

/**
 * 初始化登录状态
 * 在页面加载时调用，检查登录状态并显示相应界面
 */
function initAuth() {
    if (isLoggedIn()) {
        hideLoginModal();
        updateUserInfo();
    } else {
        showLoginModal();
    }
}

/**
 * 更新用户信息显示
 */
function updateUserInfo() {
    const currentUserElement = document.getElementById('currentUser');
    if (currentUserElement) {
        currentUserElement.textContent = getCurrentUser();
    }
}

// ==================== 登录表单处理 ====================

/**
 * 绑定登录表单提交事件
 */
function bindLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const loginMessage = document.getElementById('loginMessage');

    if (!loginForm) {
        console.warn('未找到登录表单');
        return;
    }

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const result = login(username, password);

        if (result.success) {
            // 登录成功
            hideLoginModal();
            updateUserInfo();
            loginForm.reset();

            if (loginMessage) {
                loginMessage.className = 'message';
                loginMessage.style.display = 'none';
            }

            // 触发自定义事件，通知其他模块登录成功
            window.dispatchEvent(new CustomEvent('loginSuccess', {
                detail: { username: username }
            }));
        } else {
            // 登录失败
            if (loginMessage) {
                loginMessage.textContent = result.message;
                loginMessage.className = 'message error show';
                loginMessage.style.display = 'block';

                // 3秒后自动隐藏错误消息
                setTimeout(() => {
                    loginMessage.className = 'message';
                    loginMessage.style.display = 'none';
                }, Config.MESSAGE_CONFIG.duration);
            }
        }
    });
}

/**
 * 绑定登出按钮事件
 */
function bindLogoutButton() {
    const logoutButtons = document.querySelectorAll('.logout-btn');

    logoutButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();

            if (confirm('确定要退出登录吗？')) {
                logout();
                showLoginModal();

                // 触发自定义事件，通知其他模块登出成功
                window.dispatchEvent(new CustomEvent('logoutSuccess'));
            }
        });
    });
}

// ==================== 导出模块 ====================
const Auth = {
    // 登录功能
    login,
    logout,
    isLoggedIn,
    getCurrentUser,
    // 权限验证
    requireAuth,
    showLoginModal,
    hideLoginModal,
    initAuth,
    updateUserInfo,
    // 表单处理
    bindLoginForm,
    bindLogoutButton
};

// 如果在浏览器环境中，将Auth挂载到window对象上
if (typeof window !== 'undefined') {
    window.Auth = Auth;
}
