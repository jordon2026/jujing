<template>
  <div class="auto-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>新闻自动采集</span>
          <div>
            <el-button :loading="fetching" @click="fetchNow">
              <el-icon><Refresh /></el-icon>立即抓取
            </el-button>
            <el-button type="primary" @click="saveConfig">保存配置</el-button>
          </div>
        </div>
      </template>

      <el-alert v-if="result" :title="result" type="success" show-icon closable @close="result = ''" />

      <el-form label-width="110px" style="max-width: 860px">
        <el-form-item label="定时发布">
          <el-switch v-model="config.enabled" active-text="开启" inactive-text="关闭" />
          <span class="hint">关闭后定时任务不生效，手动抓取仍可发布</span>
        </el-form-item>
        <el-form-item label="关键词过滤">
          <el-input v-model="config.keywords" placeholder="逗号分隔，留空表示不过滤" />
          <span class="hint">标题或摘要命中任一关键词才会发布</span>
        </el-form-item>
        <el-form-item label="每源条数">
          <el-input-number v-model="config.maxPerFeed" :min="1" :max="20" />
          <span class="hint">每次抓取每个源最多发布几条</span>
        </el-form-item>
        <el-form-item label="RSS 源">
          <el-table :data="config.feeds" border size="small">
            <el-table-column label="启用" width="70">
              <template #default="{ row }"><el-switch v-model="row.enabled" /></template>
            </el-table-column>
            <el-table-column label="名称" width="120">
              <template #default="{ row }"><el-input v-model="row.name" size="small" /></template>
            </el-table-column>
            <el-table-column label="标签" width="120">
              <template #default="{ row }"><el-input v-model="row.tag" size="small" /></template>
            </el-table-column>
            <el-table-column label="RSS 地址">
              <template #default="{ row }"><el-input v-model="row.url" size="small" /></template>
            </el-table-column>
            <el-table-column width="60">
              <template #default="{ $index }">
                <el-button link type="danger" @click="config.feeds.splice($index, 1)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button size="small" style="margin-top: 8px" @click="addFeed">
            <el-icon><Plus /></el-icon>添加源
          </el-button>
        </el-form-item>
      </el-form>

      <el-divider />
      <h4>定时任务</h4>
      <p class="hint">在宝塔「计划任务」中添加 Shell 脚本，按需设置执行频率：</p>
      <div class="cron-box">
        <code>curl -s -X POST -H "X-Cron-Token: {{ config.cronToken }}" http://127.0.0.1:5000/api/news/auto/cron</code>
        <el-button size="small" @click="copyCron">复制</el-button>
      </div>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>抓取日志</span>
          <el-button size="small" @click="loadLogs">刷新</el-button>
        </div>
      </template>
      <el-table :data="logs" border>
        <el-table-column prop="time" label="时间" width="180" />
        <el-table-column prop="trigger" label="触发方式" width="100" />
        <el-table-column prop="published" label="新发布" width="90" />
        <el-table-column label="各源结果">
          <template #default="{ row }">
            <span v-for="f in row.feeds" :key="f.name" class="feed-result">
              {{ f.name }}：{{ f.status === 'ok' ? f.count + ' 条' : '失败 - ' + f.error }}
            </span>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!logs.length" description="暂无抓取记录" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Plus, Delete } from '@element-plus/icons-vue'
import { getNewsAutoConfig, saveNewsAutoConfig, fetchNewsNow, getNewsAutoLogs } from '@/api/newsAuto'

const config = ref({ enabled: true, feeds: [], keywords: '', maxPerFeed: 5, cronToken: '' })
const logs = ref([])
const fetching = ref(false)
const result = ref('')

const loadConfig = async () => {
  config.value = await getNewsAutoConfig()
}

const loadLogs = async () => {
  const res = await getNewsAutoLogs()
  logs.value = res.list || []
}

const saveConfig = async () => {
  await saveNewsAutoConfig(config.value)
  ElMessage.success('配置已保存')
}

const addFeed = () => {
  config.value.feeds.push({ name: '', url: '', tag: '行业资讯', enabled: true })
}

const fetchNow = async () => {
  fetching.value = true
  try {
    const res = await fetchNewsNow()
    result.value = res.log?.feeds?.map(f => `${f.name}：${f.status === 'ok' ? f.count + ' 条' : f.error}`).join('；') || '无结果'
    ElMessage.success(`已发布 ${res.published} 条新闻`)
    loadLogs()
  } finally {
    fetching.value = false
  }
}

const copyCron = async () => {
  const cmd = `curl -s -X POST -H "X-Cron-Token: ${config.value.cronToken}" http://127.0.0.1:5000/api/news/auto/cron`
  try {
    await navigator.clipboard.writeText(cmd)
    ElMessage.success('已复制')
  } catch {
    ElMessage.warning('复制失败，请手动选择')
  }
}

onMounted(() => {
  loadConfig()
  loadLogs()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hint {
  margin-left: 12px;
  font-size: 12px;
  color: #909399;
}
.cron-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
}
.cron-box code {
  flex: 1;
  font-size: 12px;
  word-break: break-all;
}
.feed-result {
  display: block;
  font-size: 12px;
}
</style>
