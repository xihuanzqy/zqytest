<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="top-nav">
      <div class="logo">
        <span>养护一体化管理平台</span>
      </div>
      <nav class="main-nav">
        <a-menu mode="horizontal" :selected-keys="selectedTopKeys" theme="dark" :style="{ lineHeight: '64px' }">
          <a-menu-item key="workspace">工作台</a-menu-item>
          <a-menu-item key="app-center">应用中心</a-menu-item>
          <a-menu-item key="field-construction">现场施工</a-menu-item>
          <a-menu-item key="menu1">一级菜单</a-menu-item>
          <a-menu-item key="menu2">一级菜单</a-menu-item>
          <a-menu-item key="menu3">一级菜单</a-menu-item>
        </a-menu>
      </nav>
      <div class="user-info">
        <span>杭州项目部</span>
        <a-avatar icon="user" style="margin: 0 10px" />
        <span>管理员</span>
      </div>
    </header>

    <!-- 主体内容区 -->
    <div class="main-content">
      <!-- 左侧菜单 -->
      <aside class="left-sidebar">
        <!-- 左侧菜单 -->
        <div class="sidebar-menu">
          <a-menu
            mode="inline"
            :selected-keys="selectedLeftKeys"
            :default-open-keys="defaultOpenKeys"
            :style="{ height: '100%', borderRight: 0 }"
          >
            <!-- 项目管理 -->
            <a-sub-menu key="project-management">
              <template #title>
                <span>
                  <HomeOutlined />
                  <span>项目管理</span>
                </span>
              </template>
              <a-menu-item key="maintenance-project">养护项目立项</a-menu-item>
              <a-menu-item key="project-1">三级菜单</a-menu-item>
              <a-menu-item key="project-2">三级菜单</a-menu-item>
            </a-sub-menu>

            <!-- 派工单 -->
            <a-sub-menu key="work-order">
              <template #title>
                <span>
                  <ToolOutlined />
                  <span>派工单</span>
                </span>
              </template>
            </a-sub-menu>

            <!-- 进度统计 -->
            <a-sub-menu key="progress-statistics">
              <template #title>
                <span>
                  <BarChartOutlined />
                  <span>进度统计</span>
                </span>
              </template>
            </a-sub-menu>
          </a-menu>
        </div>

        <!-- 组织树 -->
        <div class="organization-tree-container" :class="{ 'tree-collapsed': treeCollapsed }">
          <!-- 组织树内容 -->
          <div class="organization-tree">
            <div class="tree-header">
              <span>浙江交工养护集团</span>
            </div>
            <a-tree
            :tree-data="treeData"
            defaultExpandAll
            :style="{ maxHeight: '80vh', overflow: 'auto' }"
            @select="onTreeSelect"
          />
          </div>
          <!-- 收起/展开按钮 -->
          <div class="tree-toggle-btn" @click="toggleTree">
            <a-button type="text">
              <template #icon>
                <component :is="treeCollapsed ? RightOutlined : LeftOutlined" />
              </template>
            </a-button>
          </div>
        </div>
      </aside>

      <!-- 右侧主内容 -->
      <main class="content-area">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <a-breadcrumb>
            <a-breadcrumb-item
              v-for="(item, index) in currentOrganizationPath"
              :key="index"
            >
              {{ item }}
            </a-breadcrumb-item>
          </a-breadcrumb>
        </div>

        <!-- 统计卡片 -->
        <div class="stats-cards">
          <a-card class="stat-card">
            <div class="stat-content">
              <span class="stat-label">项目总数</span>
              <span class="stat-value">20</span>
            </div>
          </a-card>
          <a-card class="stat-card">
            <div class="stat-content">
              <span class="stat-label">日常养护类项目</span>
              <span class="stat-value">20</span>
            </div>
          </a-card>
          <a-card class="stat-card">
            <div class="stat-content">
              <span class="stat-label">专项养护类项目</span>
              <span class="stat-value">20</span>
            </div>
          </a-card>
          <a-card class="stat-card">
            <div class="stat-content">
              <span class="stat-label">在建项目</span>
              <span class="stat-value">20</span>
            </div>
          </a-card>
          <a-card class="stat-card">
            <div class="stat-content">
              <span class="stat-label">交验项目</span>
              <span class="stat-value">20</span>
            </div>
          </a-card>
        </div>

        <!-- 搜索条件 -->
        <div class="search-bar">
          <a-button type="primary" style="margin-left: 10px" @click="handleOpenModal('add')">新增项目</a-button>
        </div>

        <!-- 数据表格 -->
        <div class="table-container">
          <a-table
            :columns="columns"
            :data-source="tableData"
            :pagination="pagination"
            :scroll="{ x: 1300 }"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'operation'">
                <a-button type="link" @click="handleOpenModal('view', record)">查看</a-button>
                <a-button type="link" @click="handleOpenModal('edit', record)">编辑</a-button>
              </template>
            </template>
          </a-table>
        </div>
      </main>
    </div>
      <!-- 新增项目弹窗 -->
    <a-modal
      v-model:open="projectModalVisible"
      title="新增项目"
      :footer="null"
      :width="1000"
      destroyOnClose
    >
      <!-- 弹窗顶部按钮 -->
      <div class="modal-header-actions">
        <a-button @click="handleSaveDraft">暂存</a-button>
        <a-button type="primary" @click="handleSaveSubmit">保存并提交</a-button>
        <a-button danger @click="handleCloseModal">关闭</a-button>
      </div>

      <!-- 弹窗内容 -->
      <a-tabs v-model:activeKey="activeTabKey">
        <!-- 项目信息tab -->
        <a-tab-pane key="project-info" tab="项目信息">
          <div class="project-form">
            <div class="form-row">
              <div class="form-item">
                <label class="form-label">*编制人</label>
                <a-input v-model:value="projectForm.creator" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">编制日期</label>
                <a-date-picker v-model:value="projectForm.createDate" style="width: 100%" />
              </div>
              <div class="form-item">
                <label class="form-label">*所属项目部</label>
                <a-select v-model:value="projectForm.projectDepartment" placeholder="请选择">
                  <a-select-option value="huzhou">湖州片区/德清项目部</a-select-option>
                  <a-select-option value="hangzhou">杭州区域中心</a-select-option>
                  <a-select-option value="ningbo">宁波区域中心</a-select-option>
                </a-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">*项目名称</label>
                <a-input v-model:value="projectForm.name" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">项目简称</label>
                <a-input v-model:value="projectForm.shortName" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">*项目代号</label>
                <a-input v-model:value="projectForm.code" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">项目编号</label>
                <a-input v-model:value="projectForm.number" placeholder="请选择" />
              </div>
              <div class="form-item">
                <label class="form-label">*项目类型</label>
                <a-select v-model:value="projectForm.type" placeholder="请选择">
                  <a-select-option value="highway">高速日常养护</a-select-option>
                  <a-select-option value="local">地方其他项</a-select-option>
                </a-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">是否重点项目</label>
                <a-select v-model:value="projectForm.isKey" placeholder="请选择">
                  <a-select-option value="yes">是</a-select-option>
                  <a-select-option value="no">否</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*中标方式</label>
                <a-select v-model:value="projectForm.bidType" placeholder="请选择">
                  <a-select-option value="bid">公开招标</a-select-option>
                  <a-select-option value="negotiate">谈判</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*计划开工-完工日期</label>
                <a-range-picker v-model:value="projectForm.planDateRange" style="width: 100%" />
              </div>
              <div class="form-item">
                <label class="form-label">实际开工-完工日期</label>
                <a-range-picker v-model:value="projectForm.actualDateRange" style="width: 100%" />
              </div>
              <div class="form-item">
                <label class="form-label">*所属工区</label>
                <a-select v-model:value="projectForm.workArea" placeholder="请选择">
                  <a-select-option value="qingshan">青山工区</a-select-option>
                  <a-select-option value="xinqujiang">新衢江区</a-select-option>
                </a-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item full-width">
                <label class="form-label">项目概况</label>
                <a-textarea v-model:value="projectForm.description" placeholder="请输入" :rows="3" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">*中标资质</label>
                <a-select v-model:value="projectForm.qualification" placeholder="请选择">
                  <a-select-option value="level1">一级资质</a-select-option>
                  <a-select-option value="level2">二级资质</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*项目状态</label>
                <a-select v-model:value="projectForm.status" placeholder="请选择">
                  <a-select-option value="planning">规划中</a-select-option>
                  <a-select-option value="ongoing">在建</a-select-option>
                  <a-select-option value="completed">交工</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*项目属性</label>
                <a-select v-model:value="projectForm.property" placeholder="请选择">
                  <a-select-option value="daily">日常养护</a-select-option>
                  <a-select-option value="special">专项养护</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*交工类型</label>
                <a-select v-model:value="projectForm.deliveryType" placeholder="请选择">
                  <a-select-option value="normal">正常交工</a-select-option>
                  <a-select-option value="early">提前交工</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">交工状态</label>
                <a-select v-model:value="projectForm.deliveryStatus" placeholder="请选择">
                  <a-select-option value="pending">待交工</a-select-option>
                  <a-select-option value="completed">已交工</a-select-option>
                </a-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">*管养范围</label>
                <a-select v-model:value="projectForm.maintenanceScope" placeholder="请选择">
                  <a-select-option value="highway">高速公路</a-select-option>
                  <a-select-option value="local">地方道路</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*管养区域</label>
                <a-select v-model:value="projectForm.maintenanceArea" placeholder="请选择">
                  <a-select-option value="zhejiang">浙江省</a-select-option>
                  <a-select-option value="jiangsu">江苏省</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*道路性质</label>
                <a-select v-model:value="projectForm.roadNature" placeholder="请选择">
                  <a-select-option value="expressway">高速公路</a-select-option>
                  <a-select-option value="provincial">省道</a-select-option>
                  <a-select-option value="county">县道</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*实施方式</label>
                <a-select v-model:value="projectForm.implementationMode" placeholder="请选择">
                  <a-select-option value="self">自营</a-select-option>
                  <a-select-option value="subcontract">劳务分包</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">是否重点项目</label>
                <a-select v-model:value="projectForm.isKey" placeholder="请选择">
                  <a-select-option value="yes">是</a-select-option>
                  <a-select-option value="no">否</a-select-option>
                </a-select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">*是否签订合同</label>
                <a-select v-model:value="projectForm.hasContract" placeholder="请选择">
                  <a-select-option value="yes">是</a-select-option>
                  <a-select-option value="no">否</a-select-option>
                </a-select>
              </div>
              <div class="form-item">
                <label class="form-label">*合同编号</label>
                <a-input v-model:value="projectForm.contractNumber" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">*扣质保金%</label>
                <a-input-number v-model:value="projectForm.qualityDepositRate" :min="0" :max="100" />
              </div>
              <div class="form-item">
                <label class="form-label">*扣安全保证金%</label>
                <a-input-number v-model:value="projectForm.safetyDepositRate" :min="0" :max="100" />
              </div>
              <div class="form-item">
                <label class="form-label">*扣审计预留费%</label>
                <a-input-number v-model:value="projectForm.auditReserveRate" :min="0" :max="100" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-item">
                <label class="form-label">负责人</label>
                <a-input v-model:value="projectForm.manager" placeholder="请输入" />
              </div>
              <div class="form-item">
                <label class="form-label">负责人联系方式</label>
                <a-input v-model:value="projectForm.managerContact" placeholder="请输入" />
              </div>
            </div>
          </div>
        </a-tab-pane>

        <!-- 关联路段tab -->
        <a-tab-pane key="road-segments" tab="关联路段">
          <div class="road-segments">
            <div class="section-header">
              <h3>路线明细</h3>
              <a-button type="primary" @click="handleAddRoute">+ 添加路线</a-button>
            </div>
            
            <a-table
              :columns="routeColumns"
              :data-source="routeData"
              :pagination="routePagination"
              :row-key="(record) => record.key"
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'operation'">
                  <a-button type="link" danger @click="handleDeleteRoute(record.key)">删除</a-button>
                </template>
              </template>
            </a-table>

            <div class="section-header" style="margin-top: 30px">
              <h3>路段明细</h3>
            </div>
            
            <a-table
              :columns="segmentColumns"
              :data-source="segmentData"
              :pagination="segmentPagination"
              :row-key="(record) => record.key"
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'operation'">
                  <a-button type="link" danger @click="handleDeleteSegment(record.key)">删除</a-button>
                </template>
              </template>
            </a-table>
          </div>
        </a-tab-pane>

        <!-- 关联班组tab -->
        <a-tab-pane key="teams" tab="关联班组">
          <div class="teams-section">
            <div class="section-header">
              <h3>班组明细</h3>
              <a-button type="primary" @click="handleAddTeam">+ 添加班组</a-button>
            </div>
            
            <a-table
              :columns="teamColumns"
              :data-source="teamData"
              :pagination="teamPagination"
              :row-key="(record) => record.key"
            >
              <template #bodyCell="{ column, record, index }">
                <template v-if="column.key === 'operation'">
                  <a-button type="link" danger @click="handleDeleteTeam(record.key)">删除</a-button>
                </template>
              </template>
            </a-table>
          </div>
        </a-tab-pane>

        <!-- 审批流程tab -->
        <a-tab-pane key="approval-flow" tab="审批流程">
          <div class="approval-flow">
            <p>审批流程内容区域</p>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import {
  HomeOutlined,
  ToolOutlined,
  BarChartOutlined,
  RightOutlined,
  LeftOutlined
} from '@ant-design/icons-vue'

// 顶部导航选中项
const selectedTopKeys = ref(['workspace'])

// 左侧菜单选中项
const selectedLeftKeys = ref(['maintenance-project'])
const defaultOpenKeys = ref(['project-management'])

// 组织树数据
const treeData = [
  {
    title: '浙江交工集团股份有限公司养护工程分公司',
    key: 'company',
    children: [
      {
        title: '衢州区域中心',
        key: 'quzhou-center',
        children: [
          {
            title: '杭新景项目部',
            key: 'hangxinjing',
            children: [
              { title: '新衢江区', key: 'xinqujiang' }
            ]
          },
          { title: '浙西分公司', key: 'zhexi' },
          { title: '杭金衢项目部', key: 'hangjinqu' },
          { title: '黄衢南项目部', key: 'huangqunan' },
          { title: '320金寿项目部', key: '320jinshou' }
        ]
      },
      {
        title: '杭州区域中心',
        key: 'hangzhou-center',
        children: [
          { title: '丽水温区中心', key: 'lishui' },
          { title: '杭州区域中心', key: 'hangzhou' },
          { title: '宁波区域中心', key: 'ningbo' },
          { title: '舟山区域中心', key: 'zhoushan' },
          { title: '温州区域中心', key: 'wenzhou' }
        ]
      },
      { title: '设备管理站', key: 'equipment' },
      { title: '外省', key: 'other-province' },
      { title: '特种业务', key: 'special-business' }
    ]
  }
]

// 组织树展开状态
const treeCollapsed = ref(false)

// 当前选中的组织路径
const currentOrganizationPath = ref([
  '浙江交工养护集团',
  '浙江交工集团股份有限公司养护工程分公司',
  '衢州区域中心',
  '杭新景项目部',
  '新衢江区'
])

// 切换组织树展开/收起
const toggleTree = () => {
  treeCollapsed.value = !treeCollapsed.value
}

// 组织树节点点击事件处理
const onTreeSelect = (selectedKeys, info) => {
  // 获取选中节点的完整路径
  const path = []
  let current = info.node
  
  // 向上遍历获取完整路径
  while (current) {
    path.unshift(current.title)
    current = current.parent
  }
  
  // 添加根节点
  if (path[0] !== '浙江交工养护集团') {
    path.unshift('浙江交工养护集团')
  }
  
  // 更新当前组织路径
  currentOrganizationPath.value = path
  
  // 在这里可以添加根据组织ID获取对应项目列表的逻辑
  // 例如：fetchProjectsByOrganizationId(selectedKeys[0])
  console.log('选中的组织：', path)
  console.log('组织ID：', selectedKeys[0])
}

// 表格列配置
const columns = [
  { title: '序号', dataIndex: 'id', key: 'id', width: 80 },
  { title: '项目名称', dataIndex: 'name', key: 'name', width: 250 },
  { title: '项目简称', dataIndex: 'shortName', key: 'shortName', width: 150 },
  { title: '项目编号', dataIndex: 'code', key: 'code', width: 120 },
  { title: '项目类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '所属工区', dataIndex: 'workArea', key: 'workArea', width: 120 },
  { title: '计划开工日期', dataIndex: 'startDate', key: 'startDate', width: 150 },
  { title: '计划完工日期', dataIndex: 'endDate', key: 'endDate', width: 150 },
  { title: '项目状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '操作', key: 'operation', width: 100, fixed: 'right' }
]

// 表格数据
const tableData = [
  {
    id: 1,
    name: '永蓝高速公路K291边坡应急处治工程',
    shortName: '16-18年日常养护',
    code: 'RCYH-001',
    type: '高速日常养护',
    workArea: '青山工区',
    startDate: '2022-02-28',
    endDate: '2022-02-28',
    status: '在建'
  },
  {
    id: 2,
    name: '南昌管理中心药湖大桥桥下道路环境整治工程',
    shortName: '16-18年日常养护',
    code: 'RCYH-001',
    type: '高速日常养护',
    workArea: '青山工区',
    startDate: '2022-02-28',
    endDate: '2022-02-28',
    status: '在建'
  },
  {
    id: 3,
    name: '杭新景日常小修2020-2022年',
    shortName: '16-18年日常养护',
    code: 'RCYH-001',
    type: '地方其他项',
    workArea: '青山工区',
    startDate: '2022-02-28',
    endDate: '2022-02-28',
    status: '交工'
  }
]

// 分页配置
const pagination = {
  current: 1,
  pageSize: 11,
  total: 6532,
  showSizeChanger: true,
  pageSizeOptions: ['11', '20', '50', '100']
}

// 新增项目弹窗
const projectModalVisible = ref(false)
const activeTabKey = ref('project-info')

// 项目表单数据
const projectForm = ref({
  creator: '',
  createDate: null,
  projectDepartment: '',
  name: '',
  shortName: '',
  code: '',
  number: '',
  type: '',
  isKey: '',
  bidType: '',
  planDateRange: null,
  actualDateRange: null,
  workArea: '',
  description: '',
  qualification: '',
  status: '',
  property: '',
  deliveryType: '',
  deliveryStatus: '',
  maintenanceScope: '',
  maintenanceArea: '',
  roadNature: '',
  implementationMode: '',
  hasContract: '',
  contractNumber: '',
  qualityDepositRate: null,
  safetyDepositRate: null,
  auditReserveRate: null,
  manager: '',
  managerContact: ''
})

// 路线数据
const routeData = ref([])
const routeColumns = [
  { title: '路线编号', dataIndex: 'routeCode', key: 'routeCode', width: 120 },
  { title: '路线名称', dataIndex: 'routeName', key: 'routeName', width: 180 },
  { title: '路线桩号范围', dataIndex: 'routeRange', key: 'routeRange', width: 150 },
  { title: '路线长度', dataIndex: 'routeLength', key: 'routeLength', width: 100 },
  { title: '操作', key: 'operation', width: 100, fixed: 'right' }
]
const routePagination = {
  current: 1,
  pageSize: 5,
  total: 0
}

// 路段数据
const segmentData = ref([])
const segmentColumns = [
  { title: '路段编号', dataIndex: 'segmentCode', key: 'segmentCode', width: 120 },
  { title: '路段名称', dataIndex: 'segmentName', key: 'segmentName', width: 180 },
  { title: '路段桩号范围', dataIndex: 'segmentRange', key: 'segmentRange', width: 150 },
  { title: '路段长度', dataIndex: 'segmentLength', key: 'segmentLength', width: 100 },
  { title: '路线名称', dataIndex: 'routeName', key: 'routeName', width: 150 },
  { title: '操作', key: 'operation', width: 100, fixed: 'right' }
]
const segmentPagination = {
  current: 1,
  pageSize: 5,
  total: 0
}

// 班组数据
const teamData = ref([])
const teamColumns = [
  { title: '班组名称', dataIndex: 'teamName', key: 'teamName', width: 150 },
  { title: '班组类型', dataIndex: 'teamType', key: 'teamType', width: 120 },
  { title: '班组长', dataIndex: 'foreman', key: 'foreman', width: 100 },
  { title: '班组长联系方式', dataIndex: 'foremanContact', key: 'foremanContact', width: 150 },
  { title: '操作', key: 'operation', width: 100, fixed: 'right' }
]
const teamPagination = {
  current: 1,
  pageSize: 5,
  total: 0
}

// 弹窗控制方法
const handleOpenModal = (type = 'add', record = null) => {
  // 重置表单
  if (type === 'add') {
    projectForm.value = {
      creator: '',
      createDate: null,
      projectDepartment: '',
      name: '',
      shortName: '',
      code: '',
      number: '',
      type: '',
      isKey: '',
      bidType: '',
      planDateRange: null,
      actualDateRange: null,
      workArea: '',
      description: '',
      qualification: '',
      status: '',
      property: '',
      deliveryType: '',
      deliveryStatus: '',
      maintenanceScope: '',
      maintenanceArea: '',
      roadNature: '',
      implementationMode: '',
      hasContract: '',
      contractNumber: '',
      qualityDepositRate: null,
      safetyDepositRate: null,
      auditReserveRate: null,
      manager: '',
      managerContact: ''
    }
    routeData.value = []
    segmentData.value = []
    teamData.value = []
  } else if (type === 'edit' || type === 'view') {
    // 模拟加载数据，实际应该从API获取
    if (record) {
      // 填充表单数据
      projectForm.value = {
        ...projectForm.value,
        name: record.name,
        shortName: record.shortName,
        code: record.code,
        type: record.type,
        workArea: record.workArea
      }
    }
    // 模拟路线、路段、班组数据
    routeData.value = [
      { key: 1, routeCode: 'A001', routeName: '杭新景高速', routeRange: 'K0+000-K100+000', routeLength: 100 }
    ]
    segmentData.value = [
      { key: 1, segmentCode: 'A001-01', segmentName: '杭新景高速衢州段', segmentRange: 'K0+000-K20+000', segmentLength: 20, routeName: '杭新景高速' }
    ]
    teamData.value = [
      { key: 1, teamName: '养护一队', teamType: '日常养护', foreman: '张三', foremanContact: '13800138000' }
    ]
  }
  activeTabKey.value = 'project-info'
  projectModalVisible.value = true
}

const handleCloseModal = () => {
  projectModalVisible.value = false
}

const handleSaveDraft = () => {
  console.log('暂存项目数据:', projectForm.value)
  // 这里可以添加保存草稿的API调用
  projectModalVisible.value = false
}

const handleSaveSubmit = () => {
  console.log('保存并提交项目数据:', projectForm.value)
  // 这里可以添加保存并提交的API调用
  projectModalVisible.value = false
}

// 路线操作方法
const handleAddRoute = () => {
  // 这里可以添加添加路线的逻辑
  console.log('添加路线')
}

const handleDeleteRoute = (key) => {
  const index = routeData.value.findIndex(item => item.key === key)
  if (index > -1) {
    routeData.value.splice(index, 1)
  }
}

// 路段操作方法
const handleDeleteSegment = (key) => {
  const index = segmentData.value.findIndex(item => item.key === key)
  if (index > -1) {
    segmentData.value.splice(index, 1)
  }
}

// 班组操作方法
const handleAddTeam = () => {
  // 这里可以添加添加班组的逻辑
  console.log('添加班组')
}

const handleDeleteTeam = (key) => {
  const index = teamData.value.findIndex(item => item.key === key)
  if (index > -1) {
    teamData.value.splice(index, 1)
  }
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* 顶部导航 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  background-color: #001529;
  color: white;
  padding: 0 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.logo span {
  font-size: 20px;
  font-weight: bold;
  margin-left: 10px;
}

.main-nav {
  flex: 1;
  margin: 0 50px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

/* 主体内容区 */
.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* 左侧边栏 */
.left-sidebar {
  display: flex;
  min-width: 200px;
  border-right: 1px solid #e8e8e8;
  background-color: #f0f2f5;
}

.sidebar-menu {
  width: 200px;
  height: 100%;
  border-right: 1px solid #e8e8e8;
}

/* 组织树容器 */
.organization-tree-container {
  display: flex;
  transition: all 0.3s ease;
  background-color: white;
}

/* 组织树内容 */
.organization-tree {
  width: 250px;
  border-right: 1px solid #e8e8e8;
  background-color: white;
  transition: all 0.3s ease;
}

/* 收起状态 */
.organization-tree-container.tree-collapsed {
  width: 36px;
}

.organization-tree-container.tree-collapsed .organization-tree {
  width: 0;
  overflow: hidden;
  border-right: none;
}

.organization-tree-container.tree-collapsed .organization-tree {
  width: 0;
  overflow: hidden;
  border-right: none;
}

/* 树头部 */
.tree-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 15px;
  border-bottom: 1px solid #e8e8e8;
  font-weight: bold;
}

/* 收起/展开按钮 */
.tree-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  cursor: pointer;
  background-color: white;
  border-right: 1px solid #e8e8e8;
  height: 100%;
  width: 36px;
  transition: all 0.3s ease;
}

.tree-toggle-btn:hover {
  background-color: #f5f5f5;
}

/* 右侧主内容 */
.content-area {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background-color: #f0f2f5;
}

/* 面包屑 */
.breadcrumb {
  margin-bottom: 20px;
  padding: 0 10px;
}

/* 统计卡片 */
.stats-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.stat-card {
  flex: 1;
  min-width: 200px;
  text-align: center;
}

.stat-content {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #1890ff;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

/* 表格容器 */
.table-container {
  background-color: white;
  padding: 10px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
}

/* 项目表单 */
.project-form {
  padding: 20px 0;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 20px;
  gap: 20px;
}

.form-item {
  flex: 1;
  min-width: 200px;
}

.form-item.full-width {
  flex: 0 0 100%;
  min-width: auto;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

/* 弹窗头部按钮 */
.modal-header-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
  gap: 10px;
}
</style>
