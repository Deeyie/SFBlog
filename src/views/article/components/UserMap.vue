<template>
  <div class="usermap" :style="{ width: width + '%' }" :data-aos="jsDh()">
    <div class="map_main" id="map">
      <div class="userMapaa" id="container" ref="userMap"></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'

// const axios = inject('axios')
import * as echarts from 'echarts'
import china from '@/assets/map/china.json' // 中国地图json数据
/* 引入aos动画库相关文件 */
import AOS from 'aos'
import 'aos/dist/aos.css'
import visitorRecordsApi, {
  VisitorRecordPageRequest
} from '@/api/visitorRecords'

//接收组件传过来的宽度，给class="usermap"设置宽度
const props = defineProps({
  width: {
    // type: Number,
    default: 100 // 默认宽度
  },
  themeId: {
    type: Number
  }
})

let mapOption = {
  legend: {
    data: ['访客来源']
  },
  tooltip: {
    show: false
  },
  geo: {
    map: 'china',
    roam: false, // 一定要关闭拖拽
    zoom: 1.6, // 调整缩放比例
    center: [105, 36], // 调整地图位置
    showLegendSymbol: false, // 存在legend时显示
    label: {
      show: false
    },
    itemStyle: {
      areaColor: 'white',
      borderColor: '#aeaeae',
      borderWidth: 0.5
    },
    emphasis: {
      itemStyle: {
        areaColor: '#f6f6f6',
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowBlur: 5,
        borderWidth: 0
      }
    }
  },
  series: [
    {
      name: '访客来源',
      type: 'scatter',
      data: [
        { name: '北京', value: [116.41995, 40.18994] },
        { name: '北京', value: [116.41995, 40.18994] }
      ], // 数据请按照实例返回的格式制造 { name: "北京", value: [116.41995, 40.18994] }
      itemStyle: {
        shadowBlur: 0,
        shadowColor: '#333',
        color: '#01aaed',
        lineStyle: { color: '#01aaed' }
      },
      coordinateSystem: 'geo',
      symbolSize: 5, // 调大数据点大小
      label: {
        formatter: '{b}',
        position: 'right',
        show: false
      }
    }
  ]
}

const userMap = ref()

//设置动画
function jsDh() {
  if (window.innerWidth < 1900) {
    //当屏幕宽度小于1900px时，不开启动画
    return ''
  } else {
    return 'zoom-in-down'
  }
}

const getVisitorRecords = async () => {
  const params: VisitorRecordPageRequest = {
    themeId: props.themeId
  }
  const res = await visitorRecordsApi.getList(params)
  if (res.code === 200) {
    const locationList = res.data.rows.map((item) => ({
      name: item.city,
      value: [Number(item.longitude), Number(item.latitude)]
    }))
    mapOption.series[0].data = locationList
  }
}

onMounted(async () => {
  await getVisitorRecords()

  setTimeout(() => {
    let map = echarts.init(userMap.value)
    echarts.registerMap('china', china)
    map.setOption(mapOption)
    /* aos动画初始化 */
    AOS.init({
      offset: 100,
      duration: 500,
      easing: 'ease-in-out-back',
      once: true // 向下滑动时，动画只发生一次
    })
  }, 0)
})
</script>
<style scoped>
.userMapaa {
  width: 100%;
  min-height: 350px;
}

/* --------userMap---- */
.usermap {
  border-radius: 5px;
  /* width: 115%; */
  /* padding: 10px; */
  /* background-color: #fff; */
  /* box-shadow: 0 8px 16px -4px #2c2d300c; */
}

.catalogue_title_b {
  font-size: 20px;
  margin-bottom: 10px;
}

.map_main {
  /* border: 1px solid rgb(240, 240, 240); */
}

/* --------userMap---- */
</style>
