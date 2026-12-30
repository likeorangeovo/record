# 大模型架构笔记

GPT-2 Small 先将输入文本转换为向量，再经过 12 层 Transformer，最后用输入序列末尾的隐藏向量预测下一个 token。每层都包含多头自注意力、前馈网络和两次残差连接。

这个系列以 GPT-2 为例介绍前向传播，再以 Llama 3.1 8B 为例计算推理开销。后续各篇按优化对象分类，分别讨论注意力的显存读写、KV 缓存大小、长上下文计算量和 FFN 参数量。

## GPT-2 与常见结构改动

示例句子为 `The cat sat on the mat because it was tired.`，共 11 个 token。第 8 行 `it` 用于说明上下文信息如何参与计算，第 11 行句号用于说明如何预测下一个 token。

| 文章 | 主要内容 |
| --- | --- |
| [01.1 输入嵌入与残差连接](./llm/01-input.md) | 从 11 个 token ID 得到 `[11, 768]` 的输入矩阵，分析单层结构。 |
| [01.2 多头自注意力](./llm/01-attention.md) | 计算 `it` 对 `cat` 的注意力权重，展开单头加权求和和多头融合。 |
| [01.3 FFN 与输出层](./llm/01-ffn.md) | 分析 `768 → 3072 → 768` 的逐行计算，以及最后一行到词表的映射。 |
| [02 位置编码、归一化与 SwiGLU](./llm/02-position-norm.md) | 对照 GPT-2，说明 RoPE、NoPE、RMSNorm、QK-Norm 和门控 FFN 的位置与作用。 |

## 推理与长上下文

预填充时，模型一次处理整个输入序列。逐词解码时，每步只新增一个位置，但全注意力仍需读取历史 K、V。两阶段的主要开销不同。

| 文章 | 主要内容 |
| --- | --- |
| [03 KV Cache 与逐词生成](./llm/03-kv-cache.md) | 说明历史 K、V 的复用条件，计算权重显存、单步计算量和缓存大小。 |
| [04 FlashAttention 的分块计算](./llm/04-swiglu-flash.md) | 通过分块和在线 Softmax，减少预填充时中间矩阵的显存读写。 |
| [05 从 MHA 到 MLA](./llm/05-kv-sharing.md) | 比较共享 KV 头和压缩 KV 向量对每个位置存储量的影响。 |
| [06 长上下文里的注意力](./llm/06-long-context.md) | 比较滑动窗口、线性注意力、稀疏注意力保留和读取历史信息的方式。 |

## 专家路由、残差与生成方式

注意力决定每个位置能读取哪些上下文信息。得到这些信息后，模型还要通过 FFN 加工特征、通过残差连接传递各层的结果，最后再生成 token。

| 文章 | 主要内容 |
| --- | --- |
| [07 MoE 与专家路由](./llm/07-moe.md) | 将稠密 FFN 换成多个专家，分别计算总参数量和单个 token 的激活参数量。 |
| [08 残差、记忆和输出](./llm/08-residual-output.md) | 介绍跨层信息传递、短语检索和多词预测，结合 `config.json` 识别模型结构。 |

## 参考资料

- 英文原片　Zachary Huang，[Give Me 2 Hours, I'll Make LLM Architectures Click Forever](https://www.youtube.com/watch?v=CRHeytFA65g)
- 视频截图　黑纹白斑马发布的 [B 站中配版](https://www.bilibili.com/video/BV1dDCVzoEPp/)

各篇开头链接到英文原片，图注时间对应中配版。两版时长略有差异。
