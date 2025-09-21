<template>
  <div class="content">
    <div class="about-page">
      <!-- 个人简介模块 -->
      <div class="item" v-show="showProfile" id="profile">
        <div class="personal-container ground-glass">
          <div class="personal-pic">
            <img :src="person.avatar" alt="个人照片" class="pic" />
          </div>
          <div class="personal-detail">
            <h3>{{ person.nickname }}</h3>
            <p>{{ person.class + person.degree }}</p>
            <p>{{ person.desc }}</p>
          </div>
          <ul class="personal-contact">
            <li
              class="contact-item"
              v-for="(contact, index) in person.contact"
              @click="goTo(contact.contact)">
              <svg class="icon" aria-hidden="true">
                <use :xlink:href="contact.icon"></use>
              </svg>
              <span>{{ contact.name }}</span>
            </li>
          </ul>
          <running-squirrel />
        </div>
      </div>

      <!-- 技术栈展示模块 -->
      <div class="item" v-show="showSkills" id="skills">
        <h3>技术栈</h3>
        <ul class="card-container">
          <li
            class="personal-exp-card ground-glass"
            v-for="(exp, index) in personalExperience"
            :key="index">
            <img :src="exp.image" alt="图标" class="personal-exp-img" />
            <div>{{ exp.name }}</div>
            <p>{{ exp.desc }}</p>
          </li>
        </ul>
      </div>

      <!-- 项目经历模块 -->
      <div class="item" v-show="showHobbies" id="projects">
        <h3>项目经历</h3>
        <ul class="project-exp-container">
          <el-tooltip
            :content="exp.link === '#' ? '暂未公开' : '点击前往'"
            placement="top"
            effect="light"
            v-for="(exp, index) in projectExperience"
            :key="index">
            <li class="project-exp-item" @click="goTo(exp.link)">
              <div class="project-exp-img">
                <img :src="exp.image" alt="项目经历图标" />
              </div>

              <div class="masks">
                <div>
                  <div class="project-exp-title">{{ exp.projecName }}</div>
                  <div class="project-exp-desc">{{ exp.desc }}</div>
                </div>
                <div class="project-exp-type">
                  <div>{{ exp.type }}</div>
                </div>
              </div>
            </li>
          </el-tooltip>
        </ul>
      </div>

      <!-- 关于本站模块 -->
      <div class="item" v-show="showHobbies" id="about-site">
        <h3>关于本站</h3>
        <div class="webinfo-content">
          <ul>
            <li
              v-for="(item, index) in about"
              :key="index"
              class="webinfo-item ground-glass">
              <div>{{ item.title }}</div>
              <p>
                {{ '&nbsp&nbsp&nbsp&nbsp&nbsp&nbsp&nbsp' + item.content }}
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="nav-container">
      <el-affix :offset="110">
        <div class="nav ground-glass">
          <ul>
            <li @click="scrollToSection('profile')">个人履历</li>
            <li @click="scrollToSection('skills')">技术栈</li>
            <li @click="scrollToSection('projects')">项目经历</li>
            <li @click="scrollToSection('about-site')">关于本站</li>
          </ul>
        </div>
      </el-affix>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import RunningSquirrel from '@/components/RunningSquirrel.vue'

function goTo(link: string) {
  if (link === '#') {
    return
  }
  window.open(link, '_blank')
}

function scrollToSection(id: string) {
  const element = document.getElementById(id)
  if (element) {
    // 定义偏移量，你可以根据实际情况调整这个值
    const offset = 50
    const top = element.getBoundingClientRect().top + window.scrollY - offset
    window.scrollTo({
      top: top,
      behavior: 'smooth'
    })
  }
}

// 个人简介数据
const person = ref({
  nickname: 'Dee',
  avatar: '/image/avatar.jpg',
  class: '2026届',
  degree: '本科',
  desc: '正在找实习、找工作。期待您的联系！！！',
  contact: {
    github: {
      icon: '#icon-GitHub',
      name: 'GitHub',
      contact: 'https://github.com/Deeyie'
    },
    qq: {
      icon: '#icon-QQ',
      name: 'QQ',
      contact: 'https://qm.qq.com/q/nj7TkOhKMg'
    },

    email: {
      icon: '#icon-email',
      name: '邮箱',
      contact: 'Mailto:deeyie@qq.com?Subject=邮箱标题&Body=邮箱内容！'
    },
    douyin: {
      icon: '#icon-douyin',
      name: '抖音',
      contact: 'https://v.douyin.com/i57nFb66/ 4@0.com'
    },
    gitee: {
      icon: '#icon-gitee',
      name: 'Gitee',
      contact: 'https://gitee.com/deeyie'
    },
    wechat: {
      icon: '#icon-weixin',
      name: '微信',
      contact: 'https://u.wechat.com/MNiq0tywmgUn7vdXeJMzo7I?s=3'
    },

    bilibili: {
      icon: '#icon-bzhan',
      name: 'B站',
      contact: 'https://space.bilibili.com/149921408'
    },
    xiaohongshu: {
      icon: '#icon-xiaohongshu',
      name: '小红书',
      contact:
        'https://www.xiaohongshu.com/user/profile/64579952000000000f004d86'
    }
  }
})

// 技术栈数据
const personalExperience = [
  {
    image: '/image/tech_stack/vue.png',
    name: 'Vue 3',
    desc: '熟悉 Vue 3 进行前端开发'
  },
  {
    image: '/image/tech_stack/element.png',
    name: 'Element Plus',
    desc: '熟悉运用 Element Plus 搭建界面'
  },
  {
    image: '/image/tech_stack/javascript.svg',
    name: 'JavaScript',
    desc: '熟悉 JavaScript 语言'
  },
  {
    image: '/image/tech_stack/typescript.png',
    name: 'TypeScript',
    desc: '熟悉 TypeScript 进行项目开发'
  },
  {
    image: '/image/tech_stack/spring-boot.svg',
    name: 'Spring Boot',
    desc: '熟悉 Spring Boot 进行项目开发'
  },
  {
    image: '/image/tech_stack/mysql.png',
    name: 'MySQL',
    desc: '熟悉 MySQL 进行数据库操作'
  },
  {
    image: '/image/tech_stack/Git.svg',
    name: 'Git',
    desc: '熟悉 Git 进行版本控制，能够进行团队协作'
  },
  {
    image: '/image/tech_stack/java.png',
    name: 'Java',
    desc: '熟悉 JavaSE 的程序开发'
  },
  {
    image: '/image/tech_stack/mybatis.svg',
    name: 'Mybatis',
    desc: '熟悉 Mybatis 持久层框架'
  },
  {
    image: '/image/tech_stack/maven.png',
    name: 'Maven',
    desc: '了解使用 Maven 做依赖管理和项目打包'
  },
  {
    image: '/image/tech_stack/redis.png',
    name: 'Redis',
    desc: '了解 Redis 的使用'
  },
  {
    image: '/image/tech_stack/react.svg',
    name: 'React',
    desc: '了解 React 框架的使用'
  },
  {
    image: '/image/tech_stack/more.svg',
    name: '更多',
    desc: '正在努力学习中...'
  }
]

// 项目经历数据
const projectExperience = [
  {
    image: '/image/project_experience/2.png',
    projecName: '满天慧垠后台管理系统',
    desc: '一个基于 Vue3.0 + Element Plus 开发的后台管理系统',
    type: 'WEB前端后台管理',
    link: '#'
  },
  {
    image: '/image/project_experience/2.png',
    projecName: '满天慧垠后端',
    desc: '基于 SpringBoot + MySQL 开发的后端系统',
    type: 'WEB后端程序',
    link: '#'
  },
  {
    image: '/image/project_experience/1.png',
    projecName: '留言墙',
    desc: '一个基于JSP + MySQL 开发的前后端不分离的WEB项目。',
    type: 'WEB应用程序',
    link: 'http://ai.starfinding.online:9520'
  }
]

const about = ref({
  overview: {
    title: '简介',
    content:
      '这是一个由我个人独立开发的个人博客，前端部分借助主流框架 Vue3.0 + Element Plus 等进行开发，后端部分使用 SpringBoot + MySQL 等进行开发。'
  },
  story: {
    title: '建站的故事',
    content:
      '第一次有这个想法应该在大二的时候，不过那时候还在犹豫将来走什么路。建站的起点大概是在2024年的10月左右，由于选修了JavaWeb开发，所以我想借此机会学习WEB开发。在这之前我学的是C/C++，其中C++也学了不少基础的知识，后面因为学校的课程又学了Java、Python。但是并没有正式接触过前端的语言。2024年暑假我一直在学习前端三件套HTML、CSS、JavaScript，所有的知识几乎都是通过B站学习的，即使是学校开过的课程如C语言、Java、数据库等，我也是通过B站来学习的。因为老师课堂上其实没讲多少，也只能靠课后的学习。有点说远了，回到我选修了JavaWeb开发时，因为节课作业就是做一个WEB网页，而且我暑假学习了前端的基础知识了，也算半个入门了，因此想借此机会正式建站。由于没什么页面设计经验，因此前端我参考了别人的页面设计，然后功能就按照我的想法自己实现。学校JavaWeb开发教的仍是JSP、Servlet，因此我的网站也是用JSP进行开发的。最后经过一个月的边学习边开发，一个用JSP+MySQL的简单WEB程序——“留言墙”开发完成了，这是一个简单程序，也包括用户页面和管理员页面。后面学期末一直到寒假结束我都在学习SpringBoot、MyBatis、MySQL、VUE3等主流技术，其中又了解到且使用了Vite和TypeScript等。学习的基础的知识过后，我开始尝试做相关的项目，如WEB后端。然后机缘巧合下就加入了一支缺后端的队伍，我加入后就完成了“满天慧垠”这个项目的后端部分，包括参考一些网上的内容完成了接口设计，数据库设计等。再后端完成后，我借着学习了VUE3和TS后又开始做了“满天慧垠”的前端管理员后台管理部分，UI设计依旧是用了开源项目的UI，然后去除已有功能，加入项目需要的功能。通过这几个项目的练习我一点点熟悉VUE3、TS、SpringBoot、MyBatis、MySQL等，也认识了很多前端的框架和库如Element Plus、Axios、Pinia等。基于这些积累我开始在“留言墙”想法的基础上加入更多的需求并改用前后端分离的模式搭建现在这个个人博客。我的能力仍需继续积累，因此我会继续努力，继续学习，继续进步。同时我也会把我的心得分享在本站点上，欢迎访问我的博客，一起进步！！！'
  },
  feelings: {
    title: '想说的话',
    content:
      '这是我的一个用来学习的作品，同时我希望能借助这个站点，记录我的学习生活心得等等。在项目的开发中，AI工具一直是我的得力助手，因此我觉得借助AI真的对开发很有帮助，拥抱AI是个必然的趋势。在网站的页面UI设计中，我借鉴了许多我认为好看的开源项目的设计如阿杜博客，里面有的功能跟我之前想做的类似，这个页面设计我也挺喜欢的，所以借鉴了他的作品；而在前端的代码中我也从其它开源项目中学到了很多，希望以此来进一步提升我的能力。如果你喜欢本站，就一起来互动一下吧！如果你有什么建议和批评，可以通过社交网络联系我，欢迎你！！！'
  }
})
// 控制模块显示状态
const showProfile = ref(true)
const showSkills = ref(true)
const showHobbies = ref(true)
</script>

<style scoped>
.content {
  height: fit-content;
  display: flex;
  justify-content: space-between;
  user-select: none;
  margin: 0;
  color: var(--text-color);
}

.about-page {
  flex: 5;
  display: flex;
  flex-direction: column;
  padding: 50px;
}

/*** 背景模糊 ***/
.ground-glass {
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
}

/*** 侧边导航栏 -start ***/
.nav-container {
  flex: 1;
  width: 100%;
}

.nav {
  width: 80%;
  height: fit-content;
}

.nav ul {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  padding: 20px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
}

.nav ul li {
  margin-bottom: 10px;
  font-size: var(--text-size-title);
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav ul li:hover {
  color: var(--text-hover-color);
}

/*** 侧边导航栏 -end ***/

.item {
  display: flex;
  height: fit-content;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}

.item h3 {
  font-size: 24px;
}

/*************  个人简介模块 - start ************/
.personal-container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: 90%;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  padding: 20px;
  animation: fadeIn 1s ease;
}

.personal-pic {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
}

.pic {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.personal-detail {
  width: 25%;
}
.personal-detail :nth-child(n) {
  margin: 0 0 10px 0;
  line-height: 24px;
}

.personal-detail h3 {
  font-size: 24px;
}

.personal-detail :last-child {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.personal-contact {
  display: flex;
  justify-content: space-around;
  width: 24%;
  padding: 20px 10px 10px 10px;
  flex-wrap: wrap;
  font-size: var(--text-size-sub);
}

.contact-item {
  display: flex;
  align-items: center;
  flex-direction: column;
  width: 20%;
  margin: 0 5px 10px 0;
  height: fit-content;
  cursor: pointer;
}

.contact-item:hover {
  color: var(--text-hover-color);
}

.contact-item:hover svg {
  fill: var(--text-hover-color);
}

.contact-item svg {
  width: 30px;
  height: 30px;
  fill: var(--text-color);
}

.contact-item > div {
  margin-top: 2px;
}
/***************  个人简介模块 - end ************/

/*************  技术栈模块 - start ************/
.card-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
}

.personal-exp-card {
  width: 15%;
  aspect-ratio: 1 / 1;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: var(--border-radius);
  margin: 20px;
  padding: 20px;
  text-align: center;
  transition: all 0.3s ease;
  animation: slideInLeft 1s ease;
}

.personal-exp-card > div {
  font-size: var(--text-size-title-more);
  font-weight: var(--text-weight-bold);
}

.personal-exp-img {
  width: fit-content;
  max-width: 50px;
  height: 50px;
}

.personal-exp-card:hover {
  transform: scale(1.05);
  box-shadow: 0 0 10px rgba(255, 255, 255, 0.3);
}
/***************  技术栈模块 - end ************/
/***************  关于本站模块 - start ************/

.webinfo-content {
  width: 90%;
  height: fit-content;
  padding: 20px;
  animation: fadeIn 1.5s ease;
}

.webinfo-content ul {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.webinfo-item {
  width: 80%;
  background-color: rgba(255, 255, 255, 0.1);
  margin: 10px;
  padding: 20px;
  border-radius: var(--border-radius);
}

.webinfo-item > div {
  font-weight: var(--text-weight-title);
  text-align: center;
}

.webinfo-item > p {
  font-size: var(--text-size-sub);
  margin: 10px 0;
  line-height: 24px;
}

/***************  关于本站模块 - end ************/

/***************  项目经历兴趣模块 - start ************/
.project-exp-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.project-exp-item {
  width: 45%;
  border-radius: var(--border-radius);
  margin: 20px;
  text-align: center;
  transition: all 0.3s ease;
  animation: slideInUp 1.5s ease;
  position: relative;
  cursor: pointer;
  overflow: hidden;
  margin-bottom: 4%;
}

.project-exp-img {
  display: flex;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.8);
}

.project-exp-img img {
  width: 120%;
  height: 120%;
  object-fit: cover;
  transition: all 0.3s ease;
}

.project-exp-item:hover img {
  transform: scale(0.9);
}

.masks {
  position: absolute;
  top: 66%;
  width: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  font-size: var(--text-size-main);
  height: 36%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: 0;
  transform: translateY(100%);
  animation: slideOutToBottom 0.5s ease-in-out forwards;
}

.project-exp-title {
  font-size: var(--text-size-title-more);
  line-height: 26px;
  font-weight: var(--text-weight-bold);

  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.project-exp-desc {
  margin-top: 1%;
  padding: 0 2%;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.project-exp-type {
  margin-bottom: 2.5%;
  color: var(--text-user-color);
}

.project-exp-item:hover .masks {
  opacity: 1;
  transition: all 0.3s ease;
  animation: slideInUp2 0.5s ease-in-out forwards;
}

/***************  项目经历兴趣模块 - end ************/

/***************  动画关键帧 - start ************/

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideInLeft {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideInUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideInUp2 {
  from {
    opacity: 0;
    transform: translateY(100%);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 定义从上到下退出的动画关键帧 */
@keyframes slideOutToBottom {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(100%);
  }
}
/*************  动画关键帧 - end ************/
</style>
