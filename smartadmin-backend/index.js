const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// 配置CORS
app.use(cors());

// 解析JSON请求体
app.use(express.json());

// 简单的API接口
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from SmartAdmin backend!' });
});

// 用户信息接口
app.get('/api/user', (req, res) => {
  res.json({
    id: 1,
    username: 'admin',
    name: '管理员',
    role: 'admin'
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`SmartAdmin backend server running on port ${PORT}`);
});
