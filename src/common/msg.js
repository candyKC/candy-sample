/**
 * 消息提醒相关功能
 * 包含客户跟进提醒、业绩提醒等功能
 */

import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getKhMsg, getYjMsg, getTeamYjMsg } from '@/api/auth'
import { Encrypt } from '@/common/isAuth'

/**
 * 预约跟进提醒
 * @param {string} resData - 响应数据JSON字符串
 */
export const yytx_msg = (resData) => {
  const res = JSON.parse(resData)

  ElMessageBox.alert(
    `客户[<font color=red>${res.customname}</font>]需要跟进`,
    "预约跟进提醒",
    {
      dangerouslyUseHTMLString: true,
      showClose: false,
      confirmButtonText: "立即跟进",
      callback: () => {
        const userStore = useUserStore()
        const id = Encrypt(res.id)
        const url = `/customer/details?id=${id}&uids=${userStore.employeeInfo.id}`
        window.open(url, "_blank")
      }
    }
  )
}

/**
 * 新客提醒
 * @param {string} resData - 响应数据JSON字符串
 */
export const xk_msg = (resData) => {
  const res = JSON.parse(resData)

  ElMessageBox.alert(
    `客户[<font color=red>${res.customname}</font>]需要跟进`,
    "新客提醒",
    {
      dangerouslyUseHTMLString: true,
      showClose: false,
      confirmButtonText: "立即跟进",
      callback: () => {
        const userStore = useUserStore()
        const id = Encrypt(res.id)
        const url = `/customer/details?id=${id}&uids=${userStore.employeeInfo.id}`
        window.open(url, "_blank")
      }
    }
  )
}

/**
 * 主管备注提醒
 * @param {string} resData - 响应数据JSON字符串
 */
export const zgbz_msg = (resData) => {
  const res = JSON.parse(resData)

  ElMessageBox.alert(
    `客户[<font color=red>${res.customname}</font>]需要跟进`,
    "主管备注提醒",
    {
      dangerouslyUseHTMLString: true,
      showClose: false,
      confirmButtonText: "立即跟进",
      callback: () => {
        const userStore = useUserStore()
        const id = Encrypt(res.id)
        const url = `/customer/details?id=${id}&uids=${userStore.employeeInfo.id}`
        window.open(url, "_blank")
      }
    }
  )
}

/**
 * 个人业绩提醒
 */
export const yj_msg = async () => {
  try {
    const response = await getYjMsg()

    if (response.data?.yj_msg) {
      const data = JSON.parse(response.data.yj_msg)
      ElMessageBox.alert(
        `您本月达标公司考核还需要<font color=red>${data.money}</font>业绩，请尽快达标，加油！`,
        "个人业绩提醒",
        {
          dangerouslyUseHTMLString: true,
          showClose: false,
          confirmButtonText: "我知道了"
        }
      )
    }
  } catch (error) {
    console.error('获取个人业绩提醒失败:', error)
  }
}

/**
 * 团队业绩提醒
 */
export const team_yj_msg = async () => {
  try {
    const response = await getTeamYjMsg()

    if (response.data?.team_yj_msg) {
      const data = JSON.parse(response.data.team_yj_msg)
      ElMessageBox.alert(
        `您本月达标公司考核还需要<font color=red>${data.money}</font>业绩，请尽快达标，加油！`,
        "团队业绩提醒",
        {
          dangerouslyUseHTMLString: true,
          showClose: false,
          confirmButtonText: "我知道了"
        }
      )
    }
  } catch (error) {
    console.error('获取团队业绩提醒失败:', error)
  }
}

/**
 * 客户消息轮询
 * 获取各种客户提醒消息并更新状态
 */
export const khMsg = async () => {
  const userStore = useUserStore()

  try {
    const response = await getKhMsg()
    const data = response.data

    // 更新新客统计数据
    if (data.xktj_msg) {
      const xktjData = JSON.parse(data.xktj_msg)
      userStore.updateMsgStatus({
        c1: xktjData.c1 || 0,
        c2: xktjData.c2 || 0
      })
    }

    // 更新状态
    userStore.updateMsgStatus({
      status: data.status
    })

    // 延时显示各种提醒消息，避免同时弹出
    setTimeout(() => {
      if (data.yytx_msg) yytx_msg(data.yytx_msg)
    }, 50)

    setTimeout(() => {
      if (data.xk_msg) xk_msg(data.xk_msg)
    }, 100)

    setTimeout(() => {
      if (data.zgbz_msg) zgbz_msg(data.zgbz_msg)
    }, 200)

  } catch (error) {
    console.error('获取客户消息失败:', error)
  }
}

/**
 * 启动消息轮询
 * 立即执行一次，然后每60秒执行一次
 */
export const startMsgPolling = () => {
  // 立即执行一次
  khMsg()
  yj_msg()
  team_yj_msg()

  // 设置定时器，每60秒执行一次客户消息轮询
  const intervalId = setInterval(() => {
    setTimeout(() => {
      khMsg()
    }, 0)
  }, 60000)

  // 返回定时器ID，用于清理
  return intervalId
}

/**
 * 停止消息轮询
 * @param {number} intervalId - 定时器ID
 */
export const stopMsgPolling = (intervalId) => {
  if (intervalId) {
    clearInterval(intervalId)
  }
}
