import { createRouter, createWebHashHistory } from 'vue-router'
import TAU from '@/pages/图片链接/URLAddress.vue'
import pagetwo from '@/pages/内容处理/MainIndex.vue'
import PageThree from '@/pages/下载列表/MainIndex.vue'
import PageFour from '@/pages/终端显示/MainIndex.vue'
import AboutPage from '@/pages/关于/AboutPage.vue'
import SettingsPage from '@/pages/设置/SettingsPage.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'TabsAndURL',
      component: TAU,
    },
    {
      path: '/page-two',
      name: 'page-two',
      component: pagetwo,
    },
    {
      path: '/page-three',
      name: 'page-three',
      component: PageThree,
    },
    {
      path: '/page-four',
      name: 'page-four',
      component: PageFour,
    },
    {
      path: '/settings',
      name: 'settings',
      component: SettingsPage,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutPage,
    },
  ],
})

export default router
