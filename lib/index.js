/**
 * Host loader entry for the browser-only skin plugin.
 * Config 让配色出现在插件页的设置表单里，改完保存即生效。
 * 用字符串而不是 union：DSH 的表单渲染对 enum/union 的支持不稳定，
 * 纯字符串任何版本都能编辑，客户端再做别名归一，输入不易出错。
 */
import z from '@deepseek-ai/schemastery'

export const name = "ui-skin-liquid-pistachio"

export const Config = z.object({
  palette: z
    .string()
    .default("pistachio")
    .volatile()
    .description("配色方案 —— pistachio / mint / sakura。含义：pistachio = 奶油开心果与蜜瓜；mint = 晴空薄荷桃桃；sakura = 樱花海盐苏打。也接受中文别名：开心果 / 薄荷 / 樱花。"),
  rebrand: z
    .boolean()
    .default(false)
    .description("接管浏览器标签页标题与图标（默认关闭）。关闭时不动 DSH 原有标题：同时开多个窗口仍能靠标题区分。开启后标题与图标会跟随当前配色变化。改动此项需重新加载插件才生效。"),
})

/** 客户端半负责全部视觉；宿主半只声明配置。 */
export function apply() {}
