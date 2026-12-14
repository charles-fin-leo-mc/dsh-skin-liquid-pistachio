/**
 * Host loader entry for the browser-only skin plugin.
 * Config 让「材质 + 配色」出现在插件页的设置表单里，改完保存即生效。
 * 用字符串而不是 union：DSH 的表单渲染对 enum/union 的支持不稳定，
 * 纯字符串任何版本都能编辑，客户端再做别名归一，输入不易出错。
 */
import z from '@deepseek-ai/schemastery'

export const name = "ui-skin-liquid-pistachio"

export const Config = z.object({
  style: z
    .string()
    .default("crystal")
    .volatile()
    .description("材质 —— crystal / frost。含义：crystal = 清透水光；frost = 奶油磨砂。也接受中文别名：清透 / 水光 / 液态玻璃 / 奶油 / 磨砂。改动即时生效，无需重载插件。"),
  palette: z
    .string()
    .default("pistachio")
    .volatile()
    .description("配色方案 —— pistachio / mist / taro。同一 id 在两种材质下是同族色相的两套取色纪律：pistachio = 青瓷水光 / 燕麦开心果；mist = 冰川海盐 / 海盐雾蓝；taro = 雾樱水晶 / 奶樱芋泥。也接受中文别名：青瓷 / 燕麦 / 海盐 / 冰川 / 雾樱 / 芋泥。改动即时生效。"),
  refraction: z
    .boolean()
    .default(false)
    .volatile()
    .description("强制开启输入卡边缘折射（默认关）。关闭时跟随材质：清透水光默认开启，奶油磨砂默认关闭（纯磨砂、无文字重影）。改成开启会强制把奶油磨砂的输入卡也退回半透晶透底并接上 Chromium 的 SVG 位移折射。改动即时生效，但需要 Chromium 环境。"),
  rebrand: z
    .boolean()
    .default(false)
    .description("接管浏览器标签页标题与图标（默认关闭）。关闭时不动 DSH 原有标题：同时开多个窗口仍能靠标题区分。开启后标题与图标会跟随当前材质与配色变化。改动此项需重新加载插件才生效。"),
})

/** 客户端半负责全部视觉；宿主半只声明配置。 */
export function apply() {}
