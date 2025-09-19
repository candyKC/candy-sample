<template>
    <div class="home">
        <!-- 用户信息 -->
        <el-row :gutter="15">
            <el-col :md="24">
                <el-card shadow="hover" class="mb15">
                    <marquee>
                        <font color="red">{{ scrollbar }}</font>
                    </marquee>
                </el-card>
            </el-col>

            <el-col :md="24" :lg="5" :xl="4">
                <!-- 用户信息卡片 -->
                <el-card shadow="hover" class="mb15 user-info-card">
                    <template #header>
                        <div class="user-card-header">
                            <el-icon class="user-icon">
                                <User />
                            </el-icon>
                            <span>用户信息</span>
                        </div>
                    </template>
                    <div class="user-profile">
                        <!-- 用户姓名 -->
                        <div class="user-info-item">
                            <div class="user-info-icon">
                                <el-icon>
                                    <User />
                                </el-icon>
                            </div>
                            <div class="user-info-content">
                                <div class="user-info-label">姓名</div>
                                <div class="user-info-value">{{ info.realname }}</div>
                            </div>
                        </div>
                        <!-- 职位 -->
                        <div class="user-info-item">
                            <div class="user-info-icon">
                                <el-icon>
                                    <Avatar />
                                </el-icon>
                            </div>
                            <div class="user-info-content">
                                <div class="user-info-label">职位</div>
                                <div class="user-info-value">{{ info.role_name }}</div>
                            </div>
                        </div>
                        <!-- 手机号码 -->
                        <div class="user-info-item">
                            <div class="user-info-icon">
                                <el-icon>
                                    <Phone />
                                </el-icon>
                            </div>
                            <div class="user-info-content">
                                <div class="user-info-label">手机号码</div>
                                <div class="user-info-value">{{ info.mobile }}</div>
                            </div>
                        </div>
                        <!-- 所属部门 -->
                        <div class="user-info-item">
                            <div class="user-info-icon">
                                <el-icon>
                                    <OfficeBuilding />
                                </el-icon>
                            </div>
                            <div class="user-info-content">
                                <div class="user-info-label">所属部门</div>
                                <div class="user-info-value">{{ info.dpname }}</div>
                            </div>
                        </div>


                    </div>
                </el-card>

            </el-col>

            <el-col :md="24" :lg="19" :xl="20" class="mb15">
                <!-- 系统公告 -->
                <el-card shadow="hover" class="mb15">
                    <template #header>
                        <div class="card-header">
                            <div class="card-title">
                                <el-icon class="card-icon">
                                    <InfoFilled />
                                </el-icon>
                                <span>系统公告</span>
                            </div>
                            <span class="s_more" @click="handleViewMoreNotices()">更多</span>
                        </div>
                    </template>
                    <div class="info">
                        <ul class="info-ul">
                            <li class="info-item" v-for="(item, index) in notice1" :key="index">
                                <div class="info-item-left" @click="handleViewNotice(item)">{{ item.title }}</div>
                                <div class="info-item-right">{{ item.addtime }}</div>
                            </li>
                        </ul>
                    </div>
                </el-card>



            </el-col>
        </el-row>

        <!-- 查看公告弹窗 -->
        <el-dialog v-model="noticeDialogVisible" title="查看公告" width="800px" class="notice-view-dialog">
            <div class="notice-view-content">
                <div class="notice-title">{{ currentNotice.title }}</div>
                <div class="notice-meta">
                </div>
                <div class="notice-content" v-html="currentNotice.content"></div>
            </div>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="noticeDialogVisible = false">关闭</el-button>
                </div>
            </template>
        </el-dialog>



        <!-- 公告列表弹窗 -->
        <el-dialog v-model="noticeListDialogVisible" title="公告列表" width="600px" class="list-dialog notice-list-dialog">
            <div class="dialog-content">
                <div class="list-container">
                    <div class="list-header">
                        <div class="list-title">系统公告</div>
                        <div class="list-count">共 {{ noticePagination.total }} 条</div>
                    </div>
                    <div class="list-body">
                        <div class="list-items">
                            <div class="list-item notice-item" v-for="(item, index) in notice1" :key="index"
                                @click="handleViewNotice(item)">
                                <div class="item-content">
                                    <div class="item-icon notice-icon">
                                        <el-icon>
                                            <Document />
                                        </el-icon>
                                    </div>
                                    <div class="item-info">
                                        <div class="item-title">{{ item.title }}</div>
                                        <div class="item-time">{{ item.addtime }}</div>
                                    </div>
                                </div>
                                <div class="item-action">
                                    <el-icon>
                                        <ArrowRight />
                                    </el-icon>
                                </div>
                            </div>
                            <div v-if="notice1.length === 0" class="empty-state">
                                <el-empty description="暂无公告" />
                            </div>
                        </div>
                    </div>
                    <!-- 公共分页样式 -->
                    <div class="common-pagination-section">
                        <el-pagination :current-page="noticePagination.currentPage"
                            :page-size="noticePagination.pageSize" :small="true" :background="true"
                            layout="total, prev, pager, next, jumper" :total="noticePagination.total"
                            @size-change="handleNoticeSizeChange" @current-change="handleNoticeCurrentChange"
                            class="common-pagination" />
                        <button class="tg_btm">跳转</button>

                    </div>
                </div>
            </div>
        </el-dialog>


    </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowRight, User, Avatar, Phone, OfficeBuilding, Document } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import TOOLS from '@/utils/tools'
import { getNoticeList } from '@/api/setting'

// 用户存储
const userStore = useUserStore()

// 用户信息
const info = computed(() => userStore.employeeInfo)



// 公告信息 - 使用Mock数据
const notice = computed(() => {
    return userStore.notice || []
})

// 响应式数据
const scrollbar = userStore.init_option?.config?.scrollbar

// 弹窗相关
const noticeDialogVisible = ref(false)
const noticeListDialogVisible = ref(false)

// 当前查看的公告数据
const currentNotice = ref({
    title: '',
    content: '',
    addtime: ''
})



// 公告列表数据
const notice1 = ref([])
const noticePagination = reactive({
    currentPage: 1,
    pageSize: 30,
    total: 0
})





// 查看公告详情
const handleViewNotice = (item) => {
    currentNotice.value = {
        title: item.title || '',
        content: item.content || '',
        addtime: item.addtime || ''
    }
    noticeDialogVisible.value = true
}

// 查看更多公告
const handleViewMoreNotices = async () => {
    noticeListDialogVisible.value = true
    await loadNoticeList()
}

// 加载公告列表
const loadNoticeList = async () => {
    try {
        const searchData = {}
        const page = noticePagination.currentPage

        const response = await getNoticeList(searchData, page)

        if (response.status) {
            notice1.value = response.data.list || []
            noticePagination.total = Number(response.data.count) || 0
        } else {
            notice1.value = []
            noticePagination.total = 0
            ElMessage.error(response.msg || '获取公告列表失败')
        }
    } catch (error) {
        console.error('获取公告列表失败:', error)
        ElMessage.error('获取公告列表失败')
        notice1.value = []
        noticePagination.total = 0
    }
}

// ==================== 分页相关方法 ====================

// 创建公告分页处理器
const noticePaginationHandlers = TOOLS.createPaginationHandlers(
    noticePagination,
    null, // 这个页面没有 form.page_size
    () => loadNoticeList(),
    { scrollToTopOnPageChange: false }
)

// 使用公共分页处理方法
const { handleSizeChange: handleNoticeSizeChange, handleCurrentChange: handleNoticeCurrentChange } = noticePaginationHandlers

</script>

<style scoped>
.home {
    overflow-x: hidden;
}

.mb15 {
    margin-bottom: 15px;
}

/* 滚动公告样式 */
marquee {
    font-size: var(--font-size-base);
    line-height: 1.5;
    color: #e74c3c;
    font-weight: 500;
}

/* 卡片通用样式美化 */
.el-card {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    border: none;
    transition: all 0.3s ease;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(10px);
}

.el-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

:deep(.el-card__body) {
    padding: 10px 20px;
}

/* 用户信息卡片样式 */
.user-item {
    padding: 10px 0;
}

.user-item-right {
    width: 100%;
}

.overflow {
    overflow: hidden;
}

.margin-top {
    margin-top: 10px;
}

.user-info-card :deep(.el-card__header) {
    background: #ffffff;
    color: var(--theme-primary);
    border-radius: 12px 12px 0 0;
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
    min-height: 61px;
    display: flex;
    align-items: center;
}

.user-card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
}

.user-icon {
    font-size: 18px;
}

/* 通用卡片标题样式 */
.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    color: var(--theme-primary);
}

.card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
}

.card-icon {
    font-size: 18px;
}

/* 统一的用户信息项布局 */
.user-info-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 10px;
    background: #ffffff;
    transition: all 0.3s ease;
}

.user-info-item:hover {
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
    border-color: #667eea;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.user-info-icon {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--theme-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 18px;
    flex-shrink: 0;
}

.user-info-content {
    flex: 1;
}

.user-info-label {
    font-size: 12px;
    color: #666;
    font-weight: 500;
    margin-bottom: 4px;
}

.user-info-value {
    font-size: 13px;
    color: #303133;
    font-weight: 600;
}

/* 状态开关样式 */
.switch-with-tooltip {
    display: flex;
    align-items: center;
    gap: 8px;
}

.status-switch {
    --el-switch-on-color: var(--theme-primary);
    --el-switch-off-color: #dcdfe6;
    --el-switch-border-color: #dcdfe6;
}

.status-switch :deep(.el-switch__label) {
    font-size: 12px;
    font-weight: 500;
}

.status-switch :deep(.el-switch__label.is-active) {
    color: var(--theme-primary);
}

.status-switch :deep(.el-switch__label:not(.is-active)) {
    color: #909399;
}



/* 二维码卡片样式 */
.qr-code-card {
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 0.95) 100%);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);
}

.qr-code-card :deep(.el-card__header) {
    background: #ffffff;
    color: var(--theme-primary);
    border-radius: 12px 12px 0 0;
    padding: 15px 20px;
    border-bottom: 1px solid #ebeef5;
    min-height: 56px;
    display: flex;
    align-items: center;
}

.qr-card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
}

.qr-icon {
    font-size: 18px;
}

.qr-code-container {
    padding: 20px;
    text-align: center;
}

.qr-code-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.qr_code {
    width: 100%;
    max-width: 160px;
    height: auto;
    border-radius: 12px;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
}

.qr_code:hover {
    transform: scale(1.05);
}

.qr-code-tip {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #909399;
    background: rgba(255, 255, 255, 0.8);
    padding: 8px 12px;
    border-radius: 20px;
    border: 1px solid #e4e7ed;
}





.info-ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px;
    margin-bottom: 8px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0.7) 100%);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s ease;
    border-left: 4px solid transparent;
}

.info-item:hover {
    background: var(--theme-primary);
    color: white;
    transform: translateX(5px);
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.info-item:last-child {
    margin-bottom: 0;
}

.info-item-left {
    flex: 1;
    color: inherit;
    font-size: var(--font-size-base);
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.info-item-right {
    color: rgba(0, 0, 0, 0.6);
    font-size: 12px;
    margin-left: 10px;
    transition: color 0.3s ease;
}

.info-item:hover .info-item-right {
    color: rgba(255, 255, 255, 0.8);
}

/* 更多按钮样式 */
.s_more {
    float: right;
    cursor: pointer;
    font-size: 12px;
    font-weight: 500;
    transition: all 0.3s ease;
    padding: 4px 8px;
    border-radius: 4px;
    background: rgba(255, 255, 255, 0.2);
}

.s_more:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
}



/* 弹窗样式 */
.notice-view-dialog :deep(.el-dialog__header) {
    padding: 20px 20px 10px;
    border-bottom: 1px solid var(--theme-border-base);
}

.notice-view-dialog :deep(.el-dialog__title) {
    font-size: 16px;
    font-weight: 600;
    color: var(--theme-text-primary);
}

.notice-view-dialog :deep(.el-dialog__body) {
    padding: 20px;
}

.notice-view-content {
    max-height: 500px;
    overflow-y: auto;
}

.notice-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--theme-text-primary);
    margin-bottom: 15px;
    line-height: 1.4;
    text-align: center;
}

.notice-meta {
    font-size: 12px;
    color: var(--theme-text-secondary);
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid var(--theme-border-light);
}

.notice-content {
    font-size: var(--font-size-base);
    line-height: 2;
    color: var(--theme-text-primary);
}

.notice-content :deep(img) {
    max-width: 100%;
    height: auto;
}



.dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding: 20px 20px 0;
    border-top: 1px solid var(--theme-border-base);
}

/* 通用列表弹窗样式 */
.list-dialog :deep(.el-dialog__header) {
    padding: 24px 28px 20px;
    border-bottom: none;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px 12px 0 0;
    position: relative;
}

.list-dialog :deep(.el-dialog__header)::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.3) 50%, transparent 100%);
}

.list-dialog :deep(.el-dialog__title) {
    font-size: 20px;
    font-weight: 700;
    color: white;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.list-dialog :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.list-dialog :deep(.el-dialog__body) {
    padding: 0;
    max-height: 70vh;
    overflow: hidden;
    background: #f8fafc;
}

.dialog-content {
    height: 100%;
    display: flex;
    flex-direction: column;
}

.list-container {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 24px 16px;
    border-bottom: 1px solid #f0f0f0;
    background: #fafafa;
}

.list-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
}

.list-count {
    font-size: var(--font-size-base);
    color: #909399;
}

.list-body {
    flex: 1;
    padding: 16px 24px;
    overflow-y: auto;
    background: #fff;
}

/* 通用列表项样式 */
.list-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.list-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%);
    border: 1px solid #e4e7ed;
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.item-content {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 16px;
}

.item-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--theme-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 18px;
    transition: all 0.3s ease;
}

.item-info {
    flex: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
}

.item-title {
    font-size: 15px;
    font-weight: 500;
    color: inherit;
    line-height: 1.4;
    margin: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.item-time {
    font-size: 12px;
    color: #909399;
    transition: color 0.3s ease;
    flex-shrink: 0;
    white-space: nowrap;
}

.item-action {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #f0f0f0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #666;
    font-size: 16px;
    transition: all 0.3s ease;
}

/* 公告特定样式 */
.notice-item:hover {
    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
    color: white;
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
    border-color: transparent;
}

.notice-item:hover .item-icon,
.notice-item:hover .item-action {
    background: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
}

.notice-item:hover .item-time {
    color: rgba(255, 255, 255, 0.8);
}



/* 空状态样式 */
.empty-state {
    padding: 60px 20px;
    text-align: center;
}
</style>