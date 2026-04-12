## 1. 架构设计
```mermaid
graph TD
    A["Frontend (React)"] --> B["React Three Fiber (3D渲染)"]
    A --> C["用户输入 (鼠标/触摸)"]
```

## 2. 技术描述
- 前端：React@18 + Vite + TailwindCSS
- 3D 引擎：three, @react-three/fiber, @react-three/drei, @react-three/postprocessing
- 动画库：framer-motion (用于UI动画), gsap (用于复杂时间轴，如需要)
- 部署：静态网站托管

## 3. 路由定义
| 路由 | 目的 |
|------|------|
| / | 心形粒子特效主页 |