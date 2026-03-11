/**
 * HTML小游戏平台 - UI交互模块
 * 提供通用的UI交互功能
 */

// ==================== 消息提示 ====================

/**
 * 显示消息提示
 * @param {string} message - 消息内容
 * @param {string} type - 消息类型 (success/error/warning/info)
 * @param {number} duration - 显示时长（毫秒），0表示不自动隐藏
 */
function showMessage(message, type = 'info', duration = Config.MESSAGE_CONFIG.duration) {
    // 查找或创建消息容器
    let messageContainer = document.getElementById('global-message-container');

    if (!messageContainer) {
        messageContainer = document.createElement('div');
        messageContainer.id = 'global-message-container';
        messageContainer.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            max-width: 400px;
        `;
        document.body.appendChild(messageContainer);
    }

    // 创建消息元素
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type} show`;
    messageElement.textContent = message;
    messageElement.style.display = 'block';
    messageElement.style.marginBottom = '10px';

    // 添加到容器
    messageContainer.appendChild(messageElement);

    // 自动隐藏
    if (duration > 0) {
        setTimeout(() => {
            messageElement.classList.remove('show');
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 300);
        }, duration);
    }

    return messageElement;
}

/**
 * 显示成功消息
 * @param {string} message - 消息内容
 */
function showSuccessMessage(message) {
    return showMessage(message, 'success');
}

/**
 * 显示错误消息
 * @param {string} message - 消息内容
 */
function showErrorMessage(message) {
    return showMessage(message, 'error');
}

/**
 * 显示警告消息
 * @param {string} message - 消息内容
 */
function showWarningMessage(message) {
    return showMessage(message, 'warning');
}

/**
 * 显示信息消息
 * @param {string} message - 消息内容
 */
function showInfoMessage(message) {
    return showMessage(message, 'info');
}

// ==================== 模态框 ====================

/**
 * 显示模态框
 * @param {string} modalId - 模态框ID
 */
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

/**
 * 隐藏模态框
 * @param {string} modalId - 模态框ID
 */
function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * 切换模态框显示状态
 * @param {string} modalId - 模态框ID
 */
function toggleModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.toggle('active');
    }
}

/**
 * 点击模态框外部关闭
 * @param {string} modalId - 模态框ID
 */
function bindModalCloseOnClickOutside(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                hideModal(modalId);
            }
        });
    }
}

// ==================== 标签页切换 ====================

/**
 * 切换标签页
 * @param {string} tabId - 标签页ID
 * @param {string} activeClass - 激活状态的CSS类名
 */
function switchTab(tabId, activeClass = 'active') {
    // 移除所有标签按钮的激活状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove(activeClass);
    });

    // 移除所有标签内容的激活状态
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove(activeClass);
    });

    // 激活当前标签
    const tabButton = document.querySelector(`[data-tab="${tabId}"]`);
    const tabContent = document.getElementById(tabId);

    if (tabButton) {
        tabButton.classList.add(activeClass);
    }

    if (tabContent) {
        tabContent.classList.add(activeClass);
    }
}

/**
 * 绑定标签页切换事件
 */
function bindTabSwitch() {
    const tabButtons = document.querySelectorAll('.tab-btn');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            if (tabId) {
                switchTab(tabId);
            }
        });
    });
}

// ==================== 进度条 ====================

/**
 * 显示进度条
 * @param {number} progress - 进度值 (0-100)
 */
function updateProgressBar(progress) {
    const progressBar = document.getElementById('progress-bar-fill');
    const progressText = document.getElementById('progress-text');

    if (progressBar) {
        progressBar.style.width = `${progress}%`;
    }

    if (progressText) {
        progressText.textContent = `${Math.round(progress)}%`;
    }
}

/**
 * 显示上传进度
 * @param {number} loaded - 已上传字节数
 * @param {number} total - 总字节数
 */
function showUploadProgress(loaded, total) {
    const progress = (loaded / total) * 100;
    updateProgressBar(progress);
}

/**
 * 隐藏进度条
 */
function hideProgressBar() {
    const progressBar = document.getElementById('progress-bar-fill');
    const progressText = document.getElementById('progress-text');

    if (progressBar) {
        progressBar.style.width = '0%';
    }

    if (progressText) {
        progressText.textContent = '0%';
    }
}

// ==================== 表单验证 ====================

/**
 * 验证必填字段
 * @param {HTMLFormElement} form - 表单元素
 * @returns {boolean} 验证是否通过
 */
function validateRequiredFields(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = 'var(--danger-color)';

            // 添加错误提示
            let errorElement = field.parentNode.querySelector('.error-message');
            if (!errorElement) {
                errorElement = document.createElement('small');
                errorElement.className = 'error-message';
                errorElement.style.color = 'var(--danger-color)';
                field.parentNode.appendChild(errorElement);
            }
            errorElement.textContent = '此字段为必填项';
        } else {
            field.style.borderColor = '';
            const errorElement = field.parentNode.querySelector('.error-message');
            if (errorElement) {
                errorElement.remove();
            }
        }
    });

    return isValid;
}

/**
 * 清除表单验证错误
 * @param {HTMLFormElement} form - 表单元素
 */
function clearFormValidation(form) {
    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(field => {
        field.style.borderColor = '';
        const errorElement = field.parentNode.querySelector('.error-message');
        if (errorElement) {
            errorElement.remove();
        }
    });
}

// ==================== 加载状态 ====================

/**
 * 显示加载状态
 * @param {HTMLElement} element - 要显示加载状态的元素
 * @param {string} text - 加载文本
 */
function showLoading(element, text = '加载中...') {
    if (!element) return;

    element.dataset.originalText = element.textContent || '';
    element.disabled = true;
    element.textContent = text;
    element.classList.add('loading');
}

/**
 * 隐藏加载状态
 * @param {HTMLElement} element - 要隐藏加载状态的元素
 */
function hideLoading(element) {
    if (!element) return;

    element.disabled = false;
    element.textContent = element.dataset.originalText || element.textContent;
    element.classList.remove('loading');
    delete element.dataset.originalText;
}

// ==================== 确认对话框 ====================

/**
 * 显示确认对话框
 * @param {string} message - 确认消息
 * @param {Function} onConfirm - 确认回调函数
 * @param {Function} onCancel - 取消回调函数
 */
function showConfirmDialog(message, onConfirm, onCancel) {
    if (confirm(message)) {
        if (typeof onConfirm === 'function') {
            onConfirm();
        }
    } else {
        if (typeof onCancel === 'function') {
            onCancel();
        }
    }
}

// ==================== 空状态处理 ====================

/**
 * 显示空状态
 * @param {HTMLElement} container - 容器元素
 * @param {string} message - 空状态消息
 */
function showEmptyState(container, message = '暂无数据') {
    if (!container) return;

    container.innerHTML = `
        <div class="empty-state">
            <div class="empty-state-icon">📭</div>
            <div class="empty-state-text">${message}</div>
        </div>
    `;
}

// ==================== 导出模块 ====================
const UI = {
    // 消息提示
    showMessage,
    showSuccessMessage,
    showErrorMessage,
    showWarningMessage,
    showInfoMessage,
    // 模态框
    showModal,
    hideModal,
    toggleModal,
    bindModalCloseOnClickOutside,
    // 标签页切换
    switchTab,
    bindTabSwitch,
    // 进度条
    updateProgressBar,
    showUploadProgress,
    hideProgressBar,
    // 表单验证
    validateRequiredFields,
    clearFormValidation,
    // 加载状态
    showLoading,
    hideLoading,
    // 确认对话框
    showConfirmDialog,
    // 空状态处理
    showEmptyState
};

// 如果在浏览器环境中，将UI挂载到window对象上
if (typeof window !== 'undefined') {
    window.UI = UI;
}
