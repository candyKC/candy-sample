/**
 * 认证相关 API 接口
 */

import { post } from '@/utils/request'

/**
 * 用户登录
 * @param {Object} loginData - 登录数据
 * @param {string} loginData.username - 用户名
 * @param {string} loginData.password - 密码
 * @param {string} loginData.captcha - 验证码
 * @returns {Promise} 登录结果
 */
export const login = (loginData) => {
  return post('api/index/login', loginData)
}

/**
 * 获取验证码
 * @param {string} username - 用户名
 * @returns {Promise} 验证码结果
 */
export const getCaptcha = (data) => {
  return post('api/index/sms', data)
}

/**
 * 获取初始化数据
 * @returns {Promise} 初始化数据
 */
export const getInit = () => {
  return post('api/Common/init')
}

/**
 * 切回超级管理员
 * 用于从普通用户身份切换回超级管理员身份
 * @returns {Promise} 切换结果
 */
export const backSuperAdmin = () => {
  return post('api/common/backSuperAdmin')
}

/**
 * 获取客户消息
 * @returns {Promise} 客户消息数据
 */
export const getKhMsg = () => {
  return post('api/Common/kh_msg', {}, { showMask: false, showLoading: false })
}

/**
 * 获取个人业绩提醒
 * @returns {Promise} 个人业绩提醒数据
 */
export const getYjMsg = () => {
  return post('api/Common/yj_msg', {}, { showMask: false, showLoading: false })
}

/**
 * 获取团队业绩提醒
 * @returns {Promise} 团队业绩提醒数据
 */
export const getTeamYjMsg = () => {
  return post('api/Common/team_yj_msg', {}, { showMask: false, showLoading: false })
}

/**
 * 开启用户受理状态
 * @param {Object} data - 包含用户ID的数据
 * @param {string} data.id - 用户ID
 * @returns {Promise} 切换结果
 */
export const openUserStatus = (data) => {
  return post('api/Common/open_status', data)
}

/**
 * 验证身份证号码
 * @param {Object} data - 身份证验证数据
 * @param {string} data.id_card - 身份证号码
 * @returns {Promise} 验证结果
 */
export const checkIdCard = (data) => {
  return post('api/Common/check_id_card', data)
}

/**
 * 关闭用户受理状态
 * @param {Object} data - 包含用户ID的数据
 * @param {string} data.id - 用户ID
 * @returns {Promise} 切换结果
 */
export const closeUserStatus = (data) => {
  return post('api/Common/close_status', data)
}
