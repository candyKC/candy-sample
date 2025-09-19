<template>
  <div class="common-page">
    <div class="common-page-content">
      <el-card class="common-card">
        <!-- 搜索条件区域 -->
        <div class="search-section">
          <ul class="search-form">
            <li class="form_item">
              <label class="label">部门</label>
              <div class="input_box">
                <el-select v-model="form.did" filterable class="input" @change="changeDepart">
                  <el-option v-for="item in depart_option" :key="item.id" :label="item.dpname" :value="item.id">
                    <span v-html="item.html" style="letter-spacing:6px"></span>
                    {{ item.dpname }}
                  </el-option>
                </el-select>
              </div>
            </li>
            <li class="form_item">
              <div class="input_box">
                <el-select v-model="form.eid" filterable class="input">
                  <el-option label="全部" value=" "></el-option>
                  <el-option v-for="item in user_option" :key="item.id" :label="item.realname"
                    :value="item.id"></el-option>
                </el-select>
              </div>
            </li>
            <li class="form_item">
              <label class="label">操作内容</label>
              <div class="input_box">
                <el-input v-model.trim="form.operate_desc" placeholder="请输入操作内容" clearable class="input"
                  @keyup.enter="handleSearch" />
              </div>
            </li>
            <li class="form_item">
              <label class="label">操作URL</label>
              <div class="input_box">
                <el-input v-model.trim="form.operate_url" placeholder="请输入操作URL" clearable class="input"
                  @keyup.enter="handleSearch" />
              </div>
            </li>
            <li class="form_item">
              <label class="label">时间范围</label>
              <div class="input_box">
                <el-date-picker v-model="times" type="daterange" align="right" unlink-panels range-separator="至"
                  start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                  :shortcuts="shortcuts"></el-date-picker>
              </div>
            </li>
            <li class="form_item">
              <div class="input_box">
                <el-button type="primary" @click="handleSearch" :icon="Search" class="search-btn">搜索</el-button>
              </div>
            </li>
          </ul>
        </div>

        <!-- 表格区域 -->
        <div class="common-table-container" >
          <table class="common-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>操作人ID</th>
                <th>操作人名称</th>
                <th>操作类型</th>
                <th>URL</th>
                <th width="200">操作轨迹</th>
                <th>记录时间</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in tableData" :key="item.id">
                <td class="tw_1">{{ item.id }}</td>
                <td class="tw_2">{{ item.eid }}</td>
                <td class="tw_3">{{ item.realname }}</td>
                <td class="tw_4">{{ item.type }}</td>
                <td class="tw_5">{{ item.operate_url }}</td>
                <td class="tw_10">{{ item.operate_desc }}</td>
                <td class="tw_7">{{ item.addtime }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 分页区域 -->
        <div class="common-pagination-section">
          <el-pagination :current-page="pagination.currentPage" :page-size="pagination.pageSize" :small="true"
            :background="true" layout="total, prev, pager, next, jumper" :total="pagination.total" pager-count="5"
            @size-change="handleSizeChange" @current-change="handleCurrentChange" class="common-pagination" />
            <button class="tg_btm" @size-change="handleSizeChange">跳转</button>

        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { logsApi } from '@/api/logs'
import { useUserStore } from '@/stores/user'
import TOOLS from '@/utils/tools'

// 表格数据
const tableData = ref([])
const tableLoading = ref(false)

// 搜索表单
const form = reactive({
  did: "",
  eid: " ",
  operate_desc: "",
  operate_url: "",
  stime: "",
  etime: ""
})

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 30,
  total: 0
})

// 时间选择器
const times = ref([])

// 使用通用的日期选择器快捷选项
const shortcuts = TOOLS.DatePickerShortcuts

// 获取部门选项
const init_option = useUserStore().init_option?.common_option
const depart_option = TOOLS.Flaten(init_option?.depart_option || [])

// 用户选项
const user_option = ref([])

/**
 * 加载操作日志列表
 */
const loadOperationLogList = async () => {
  try {
    tableLoading.value = true

    // 处理时间范围
    if (times.value && times.value.length === 2) {
      form.stime = times.value[0]
      form.etime = times.value[1]
    } else {
      form.stime = ""
      form.etime = ""
    }

    // 构建搜索条件
    const searchData = {
      did: form.did,
      eid: form.eid,
      operate_desc: form.operate_desc,
      operate_url: form.operate_url,
      stime: form.stime,
      etime: form.etime
    }

    // 获取当前分页参数
    const page = pagination.currentPage

    // 调用API获取操作日志列表数据
    const response = await logsApi.getOperationLogList(searchData, page)

    // 检查API响应状态并更新数据
    if (response.status) {
      tableData.value = response.data.list || []
      pagination.total = Number(response.data.count) || 0
    } else {
      tableData.value = []
      pagination.total = 0
      ElMessage.error(response.msg || '获取操作日志列表失败')
    }
  } catch (error) {
    console.error('加载操作日志列表失败:', error)
    ElMessage.error('加载操作日志列表失败')
    tableData.value = []
    pagination.total = 0
  } finally {
    tableLoading.value = false
  }
}

// 部门用户数据缓存
const departmentUsersCache = new Map()

// 获取部门用户列表（带缓存）
const getDepartmentUsers = async (did) => {
  if (!did || did === ' ') {
    return []
  }

  // 检查缓存
  if (departmentUsersCache.has(did)) {
    return departmentUsersCache.get(did)
  }

  try {
    const response = await logsApi.get_sub_department_employee(did)
    if (response.status) {
      const users = response.data || []
      // 缓存结果
      departmentUsersCache.set(did, users)
      return users
    }
    return []
  } catch (error) {
    console.error('获取用户列表失败:', error)
    return []
  }
}

// 部门变化时获取用户列表
const changeDepart = async () => {
  form.eid = " "
  user_option.value = await getDepartmentUsers(form.did)
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadOperationLogList()
}

// 创建分页处理器
const paginationHandlers = TOOLS.createPaginationHandlers(
  pagination,
  null, // 这个页面没有 form.page_size
  () => loadOperationLogList(),
  { scrollToTopOnPageChange: true }
)

// 使用公共分页处理方法
const { handleSizeChange, handleCurrentChange } = paginationHandlers

// 初始化数据
const initData = async () => {
  await loadOperationLogList()
}

// 页面挂载时初始化
onMounted(() => {
  initData()
  if (depart_option.length > 0) {
    form.did = depart_option[0].id;
  }
})
</script>

<style scoped>
.tw_1{
  width: 80px;
}
.tw_10 {
  max-width: 600px;
  word-wrap: break-word;
  overflow-wrap: break-word;
}
</style>
