/**
 * 首页和公共接口
 */

import { post } from '@/utils/request'

/**
 * 获取公共配置信息
 * @returns {Promise} 配置信息
 */
export const getConfig = () => {
  return post('api/index/config', {}, {
    showLoading: false,
    showMask: false
  })
}


