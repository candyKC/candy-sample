/**
 * 主题相关API
 */
import { post } from '@/utils/request'

/**
 * 编辑样式主题
 * @param {number} style 主题ID
 * @returns {Promise} 请求结果
 */
export function editStyle(style) {
  return post('/api/Common/edit_style', { style }, {
    loadingText: '正在切换主题'
  })
}
