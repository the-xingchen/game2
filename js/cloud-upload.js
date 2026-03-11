/**
 * HTML小游戏平台 - 云服务器上传模块
 * 提供云服务器文件上传和删除功能
 */

// ==================== 文件验证 ====================

/**
 * 验证文件类型
 * @param {File} file - 文件对象
 * @returns {Object} 验证结果 {valid: boolean, message: string}
 */
function validateFileType(file) {
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));

    // 检查文件扩展名
    if (!Config.FILE_UPLOAD_CONFIG.allowedExtensions.includes(fileExtension)) {
        return {
            valid: false,
            message: `只允许上传 ${Config.FILE_UPLOAD_CONFIG.allowedExtensions.join(', ')} 文件`
        };
    }

    // 检查MIME类型
    if (!Config.FILE_UPLOAD_CONFIG.allowedTypes.includes(file.type)) {
        return {
            valid: false,
            message: '文件类型不正确'
        };
    }

    return {
        valid: true,
        message: '文件类型验证通过'
    };
}

/**
 * 验证文件大小
 * @param {File} file - 文件对象
 * @returns {Object} 验证结果 {valid: boolean, message: string}
 */
function validateFileSize(file) {
    if (file.size > Config.FILE_UPLOAD_CONFIG.maxSize) {
        const maxSizeMB = (Config.FILE_UPLOAD_CONFIG.maxSize / (1024 * 1024)).toFixed(2);
        return {
            valid: false,
            message: `文件大小不能超过 ${maxSizeMB}MB`
        };
    }

    return {
        valid: true,
        message: '文件大小验证通过'
    };
}

/**
 * 验证文件
 * @param {File} file - 文件对象
 * @returns {Object} 验证结果 {valid: boolean, message: string}
 */
function validateFile(file) {
    // 验证文件类型
    const typeResult = validateFileType(file);
    if (!typeResult.valid) {
        return typeResult;
    }

    // 验证文件大小
    const sizeResult = validateFileSize(file);
    if (!sizeResult.valid) {
        return sizeResult;
    }

    return {
        valid: true,
        message: '文件验证通过'
    };
}

// ==================== 云服务器上传 ====================

/**
 * 上传文件到云服务器
 * @param {File} file - 文件对象
 * @param {Function} onProgress - 进度回调函数
 * @returns {Promise<Object>} 上传结果 {success: boolean, message: string, data: Object|null}
 */
async function uploadToCloudServer(file, onProgress = null) {
    try {
        // 获取云服务器配置
        const cloudConfig = Storage.getCloudConfig();

        if (!cloudConfig.uploadApiUrl) {
            return {
                success: false,
                message: '云服务器配置未完成，请先配置上传API地址',
                data: null
            };
        }

        // 验证文件
        const validationResult = validateFile(file);
        if (!validationResult.valid) {
            return {
                success: false,
                message: validationResult.message,
                data: null
            };
        }

        // 创建FormData
        const formData = new FormData();
        formData.append('file', file);

        // 使用XMLHttpRequest以支持进度追踪
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();

            // 监听上传进度
            if (onProgress) {
                xhr.upload.addEventListener('progress', function(e) {
                    if (e.lengthComputable) {
                        onProgress(e.loaded, e.total);
                    }
                });
            }

            // 监听上传完成
            xhr.addEventListener('load', function() {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        resolve({
                            success: true,
                            message: '文件上传成功',
                            data: response
                        });
                    } catch (error) {
                        resolve({
                            success: false,
                            message: '服务器返回数据格式错误',
                            data: null
                        });
                    }
                } else {
                    resolve({
                        success: false,
                        message: `上传失败: ${xhr.status} ${xhr.statusText}`,
                        data: null
                    });
                }
            });

            // 监听上传错误
            xhr.addEventListener('error', function() {
                resolve({
                    success: false,
                    message: '网络错误，上传失败',
                    data: null
                });
            });

            // 监听上传中止
            xhr.addEventListener('abort', function() {
                resolve({
                    success: false,
                    message: '上传已取消',
                    data: null
                });
            });

            // 发送请求
            xhr.open('POST', cloudConfig.uploadApiUrl, true);

            // 添加API Token（如果配置了）
            if (cloudConfig.apiToken) {
                xhr.setRequestHeader('Authorization', `Bearer ${cloudConfig.apiToken}`);
            }

            xhr.send(formData);
        });

    } catch (error) {
        console.error('云服务器上传失败:', error);
        return {
            success: false,
            message: `上传失败: ${error.message}`,
            data: null
        };
    }
}

/**
 * 删除云服务器文件
 * @param {string} cloudFileId - 云服务器文件ID
 * @returns {Promise<Object>} 删除结果 {success: boolean, message: string}
 */
async function deleteFromCloudServer(cloudFileId) {
    try {
        // 获取云服务器配置
        const cloudConfig = Storage.getCloudConfig();

        if (!cloudConfig.deleteApiUrl) {
            return {
                success: false,
                message: '云服务器配置未完成，请先配置删除API地址'
            };
        }

        // 使用Fetch API发送删除请求
        const response = await fetch(cloudConfig.deleteApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(cloudConfig.apiToken && { 'Authorization': `Bearer ${cloudConfig.apiToken}` })
            },
            body: JSON.stringify({ fileId: cloudFileId })
        });

        const result = await response.json();

        if (response.ok) {
            return {
                success: true,
                message: result.message || '文件删除成功'
            };
        } else {
            return {
                success: false,
                message: result.message || `删除失败: ${response.status}`
            };
        }

    } catch (error) {
        console.error('云服务器删除失败:', error);
        return {
            success: false,
            message: `删除失败: ${error.message}`
        };
    }
}

// ==================== 文件信息显示 ====================

/**
 * 显示文件信息
 * @param {File} file - 文件对象
 * @param {HTMLElement} container - 容器元素
 */
function showFileInfo(file, container) {
    if (!file || !container) return;

    const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
    const lastModified = new Date(file.lastModified).toLocaleString('zh-CN');

    container.innerHTML = `
        <div class="file-info">
            <div class="file-info-item">
                <span class="file-info-label">文件名:</span>
                <span class="file-info-value">${GameManager.escapeHtml(file.name)}</span>
            </div>
            <div class="file-info-item">
                <span class="file-info-label">文件大小:</span>
                <span class="file-info-value">${fileSizeMB} MB</span>
            </div>
            <div class="file-info-item">
                <span class="file-info-label">最后修改:</span>
                <span class="file-info-value">${lastModified}</span>
            </div>
        </div>
    `;
}

/**
 * 清除文件信息
 * @param {HTMLElement} container - 容器元素
 */
function clearFileInfo(container) {
    if (!container) return;
    container.innerHTML = '';
}

// ==================== 文件选择处理 ====================

/**
 * 绑定文件选择事件
 * @param {HTMLInputElement} fileInput - 文件输入元素
 * @param {HTMLElement} fileInfoContainer - 文件信息容器
 * @param {Function} onFileSelected - 文件选择回调函数
 */
function bindFileSelect(fileInput, fileInfoContainer, onFileSelected = null) {
    if (!fileInput) return;

    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];

        if (file) {
            // 验证文件
            const validationResult = validateFile(file);

            if (!validationResult.valid) {
                UI.showErrorMessage(validationResult.message);
                clearFileInfo(fileInfoContainer);
                fileInput.value = '';
                return;
            }

            // 显示文件信息
            showFileInfo(file, fileInfoContainer);

            // 调用回调函数
            if (typeof onFileSelected === 'function') {
                onFileSelected(file);
            }
        } else {
            clearFileInfo(fileInfoContainer);
        }
    });
}

// ==================== 导出模块 ====================
const CloudUpload = {
    // 文件验证
    validateFile,
    validateFileType,
    validateFileSize,
    // 云服务器上传
    uploadToCloudServer,
    deleteFromCloudServer,
    // 文件信息显示
    showFileInfo,
    clearFileInfo,
    // 文件选择处理
    bindFileSelect
};

// 如果在浏览器环境中，将CloudUpload挂载到window对象上
if (typeof window !== 'undefined') {
    window.CloudUpload = CloudUpload;
}
