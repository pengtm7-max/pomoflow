# 🚀 PomoFlow 部署指南

## 快速部署到 pomoflow.site

### 🎯 推荐方案：Vercel (最简单)

#### 步骤 1: 准备GitHub仓库

```bash
# 在项目目录下
cd c:\Users\Administrator\11

# 初始化 Git 仓库（如果还没有）
git init

# 添加所有文件
git add .

# 提交
git commit -m "PomoFlow - AI驱动的番茄钟应用"

# 推送到 GitHub（需要先在GitHub创建仓库）
git remote add origin https://github.com/你的用户名/pomoflow.git
git branch -M main
git push -u origin main
```

#### 步骤 2: 部署到 Vercel

**方式A: 网页部署（最简单）**

1. 访问 [https://vercel.com](https://vercel.com)
2. 使用GitHub账号登录
3. 点击 "New Project"
4. 选择你的 pomoflow 仓库
5. 点击 "Deploy"
6. 等待部署完成（约30秒）

**方式B: CLI部署**

```bash
# 安装 Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel

# 按照提示操作，选择：
# Set up and deploy? Yes
# Which scope? 选择你的账号
# Link to existing project? No
# Project name? pomoflow
# In which directory is your code? ./
# Want to override settings? No

# 部署到生产环境
vercel --prod
```

#### 步骤 3: 绑定自定义域名

1. 在 Vercel 项目设置中，找到 "Domains"
2. 添加域名: `pomoflow.site`
3. Vercel会提供DNS配置信息

4. 在你的域名注册商（如阿里云、腾讯云）添加DNS记录：

```
类型: CNAME
名称: @
值: cname.vercel-dns.com
```

或者使用A记录：
```
类型: A
名称: @
值: 76.76.21.21
```

5. 等待DNS生效（可能需要几分钟到几小时）
6. 访问 https://pomoflow.site 查看效果！

---

### 🌐 方案二：Netlify

#### 步骤 1: 网页部署

1. 访问 [https://netlify.com](https://netlify.com)
2. 注册/登录账号
3. 拖拽整个项目文件夹到页面上传
4. 等待部署完成

#### 步骤 2: 绑定域名

1. 在项目设置中找到 "Domain management"
2. 点击 "Add custom domain"
3. 输入: `pomoflow.site`
4. 按照提示配置DNS

DNS设置：
```
类型: CNAME
名称: @
值: your-site-name.netlify.app
```

---

### 📄 方案三：GitHub Pages

#### 步骤 1: 推送到GitHub

```bash
# 创建仓库后推送代码
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/pomoflow.git
git push -u origin main
```

#### 步骤 2: 启用GitHub Pages

1. 进入GitHub仓库
2. Settings → Pages
3. Source: 选择 `main` 分支
4. Save

#### 步骤 3: 配置自定义域名

1. 在Pages设置中，Custom domain 输入: `pomoflow.site`
2. 在域名注册商添加DNS记录：

```
类型: CNAME
名称: @
值: 你的用户名.github.io
```

---

## 🔧 DNS配置详解

### 如果使用阿里云DNS

1. 登录阿里云控制台
2. 进入"云解析DNS"
3. 选择域名 `pomoflow.site`
4. 添加记录：

```
记录类型: CNAME
主机记录: @
记录值: cname.vercel-dns.com (或其他平台提供的值)
TTL: 10分钟
```

### 如果使用腾讯云DNS

1. 登录腾讯云控制台
2. 进入"DNS解析"
3. 选择域名
4. 添加记录（同上）

---

## ✅ 部署检查清单

- [ ] 所有文件已提交到Git
- [ ] 代码已推送到GitHub
- [ ] 已选择部署平台（Vercel/Netlify/GitHub Pages）
- [ ] 项目已成功部署
- [ ] DNS记录已配置
- [ ] HTTPS已启用
- [ ] 访问 pomoflow.site 正常

---

## 🐛 常见问题

### 1. DNS不生效？
- 等待时间：DNS更新可能需要24-48小时
- 检查配置：确认DNS记录类型和值正确
- 清除缓存：`ipconfig /flushdns` (Windows) 或 `sudo dscacheutil -flushcache` (Mac)

### 2. 页面显示404？
- 确认index.html在根目录
- 检查分支是否正确
- 重新部署一次

### 3. HTTPS证书问题？
- Vercel和Netlify会自动配置HTTPS
- GitHub Pages需要等待几分钟
- 确保DNS配置正确

---

## 📞 需要帮助？

如果遇到问题：
1. 检查平台的部署日志
2. 查看浏览器控制台错误
3. 参考平台官方文档
4. 联系客服支持

---

**部署完成后，记得测试所有功能！** 🎉

