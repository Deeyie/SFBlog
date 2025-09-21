import { defineComponent, h } from 'vue';

// 定义 props 的类型
interface SvgIconProps {
    icon: string;
    size?: string;
    className?: string;
}

// 定义一个方法，接收 icon 和 className 并返回组件实例
export const useSvgIcon = (icon: string, size?: string, className?: string) => {
    return defineComponent({
        props: {
            icon: {
                type: String as () => string,
                default: icon
            },
            className: {
                type: String as () => string,
                default: className
            },
            size: {
                type: String as () => string,
                default: size
            }
        },
        setup(props: SvgIconProps) {
            return () => h(
                'svg',
                {
                    class: ['svg-icon', props.className].join(' '),
                    'aria-hidden': 'true',
                    'fill': 'currentColor',
                },
                [
                    h('use', {
                        'xlink:href': `#${props.icon}`
                    })
                ]
            );
        }
    });
};