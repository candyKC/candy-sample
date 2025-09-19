import { useUserStore } from '@/stores/user'
import CryptoJS from 'crypto-js'

const key = CryptoJS.enc.Utf8.parse("CDEF1234123412AB")  //十六位十六进制数作为密钥
const iv = CryptoJS.enc.Utf8.parse('AB3412CDEF123412')   //十六位十六进制数作为密钥偏移量

//加密方法
export function Encrypt(word){
  let srcs = CryptoJS.enc.Utf8.parse(word);
  let encrypted = CryptoJS.AES.encrypt(srcs, key, { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 });
  return encrypted.ciphertext.toString().toUpperCase();
}

//解密方法
export function Decrypt(word){
  try {
    if (!word || typeof word !== 'string') {
      return ''
    }

    //word =  word.replace(/\"/g, "")
    let encryptedHexStr = CryptoJS.enc.Hex.parse(word);
    let srcs = CryptoJS.enc.Base64.stringify(encryptedHexStr);
    let decrypt = CryptoJS.AES.decrypt(srcs, key, { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 });
    let decryptedStr = decrypt.toString(CryptoJS.enc.Utf8);

    // 检查解密结果是否有效
    if (!decryptedStr) {
      throw new Error('解密失败：解密结果为空，可能是数据损坏')
    }

    return decryptedStr.toString();
  } catch (error) {
    // 抛出错误而不是返回空字符串，让上层处理
    throw new Error(`解密失败: ${error.message}`)
  }
}

/**
 * 权限判断函数
 * 检查当前用户是否有访问指定URL的权限
 * @param {string} url - 需要检查权限的URL路径
 * @returns {boolean} 是否有权限访问
 */
const isAuth = (url) => {
  if (!url) return false

  const store = useUserStore()
  const funcList = store.funcList || []

  return funcList.includes(url)
}

export default isAuth
