/*
 * @Descripttion: vuepress的入口文件配置
 * @Author: likeorange
 * @Date: 2022-11-12 09:25:14
 * @LastEditors: likeorange
 * @LastEditTime: 2023-06-08 23:03:32
 */
module.exports = {
  title: '青山小站',
  description: 'Record about my studies',
  base: '/record/',
  head: [
    ['link',
      { rel: 'icon', href: '/avatar.jpg' }
      //浏览器的标签栏的网页图标，第一个'/'会遍历public文件夹的文件
    ],
  ],
  themeConfig: {
    logo: '/avatar.jpg',  //网页顶端导航栏左上角的图标
    //顶部导航栏
    nav: [
      { text: '首页', link: '/' },
      //添加下拉菜单
      {
        text: '开发基础',  //默认显示        
        ariaLabel: '开发基础',  //用于识别的label
        items: [
          { text: '前端开发', link: '/pages/develop/front/javascript.md' },
          { text: '开发工具', link: '/pages/develop/tools/git.md' },
        ]
      },
      {
        text: '计算机基础',
        ariaLabel: '计算机基础',
        items: [
          { text: '机器学习', link: '/pages/cs/machineLearning.md' },
          { text: '深度学习', link: '/pages/cs/deepLearning.md' },
          { text: '常用算法', link: '/pages/cs/dataStructure.md' },
        ]
      },
      {
        text: '自己写的小玩意',
        ariaLabel: '自己写的小玩意',
        items: [
          { text: '小工具集合', link: '/pages/tools/components.md' }
        ]
      },
      {
        text: '随便写写',
        ariaLabel: '随便写写',
        items: [
          // { text: 'English Studies', link: '/pages/life/grammar.md' },
          { text: 'Life Record', link: '/pages/life/record.md' },
        ]
      }
    ],
    //侧边导航栏：会根据当前的文件路径是否匹配侧边栏数据，自动显示/隐藏
    sidebar: {
      '/pages/cs/': [
        {
          title: '计算机基础',   // 一级菜单名称
          collapsable: true, // false为默认展开菜单, 默认值true是折叠,
          sidebarDepth: 1,    //  设置侧边导航自动提取markdown文件标题的层级，默认1为h2层级
          children: [
            ['machineLearning.md', '机器学习'],//菜单名称为'子菜单1'，跳转至/pages/folder1/test1.md
            ['deepLearning.md', '深度学习'],
            ['dataStructure.md', '常见算法'],
          ]
        },
      ],
      '/pages/develop/front/': [
        {
          title: '前端开发',
          collapsable: true,
          sidebarDepth: 1,
          children: [
            ['javascript.md', 'JavaScript'],
            ['css.md', 'Css'],
            ['html.md', 'Html'],
            ['browser.md', '浏览器'],
            ['vue.md', 'Vue'],
          ]
        },
      ],
      '/pages/develop/tools/': [
        {
          title: '开发工具',
          collapsable: true,
          sidebarDepth: 1,
          children: [
            ['git.md', 'git'],
            ['webpack.md', 'webpack'],
          ]
        },
      ],
      '/pages/life/': [
        {
          title: '日常记录',
          collapsable: true,
          sidebarDepth: 1,
          children: [
            ['record.md', '橙子生长记录'],
          ]
        }
      ],
      '/pages/tools/': [
         {
          title: '自己写的小玩意',
          collapsable: true,
          sidebarDepth: 1,
          children: [
            ['components.md', 'elements-plus组件二次封装'],
          ]
        }
      ], 
      //...可添加多个不同的侧边栏，不同页面会根据路径显示不同的侧边栏
    }
  }
}