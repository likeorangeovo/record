# 08 残差、记忆和输出

> [大模型架构笔记](../gpt2.md) · [Zachary Huang 英文原片 01:36:40](https://www.youtube.com/watch?v=CRHeytFA65g&t=5800s)

在一个 Transformer Block 中，无论 FFN 使用稠密网络还是 [MoE](./07-moe.md)，输出都要恢复到与输入相同的维度，再写回残差流。残差流将信息传给后续各层，最终的隐藏状态用于预测下一个 token。

其中，mHC 和 Attention Residuals 改变了各层读写残差的方式，Engram 为残差流补充短语特征。输出阶段的多 token 预测和扩散生成则涉及预测目标与生成顺序。

## 残差连接与跨层注意力

![单条残差流、多条残差流与跨层注意力](./images/08-residuals.png)

*[01:37:05 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=5825) · 左图为普通残差连接，中图为 mHC 的四条残差流，右图中的弧线表示当前层对历史层输出的加权读取。*

### 普通残差连接

将每次 Attention 或 FFN 产生的更新量记作 `Δ`。连续执行三次残差相加后，隐藏状态为 `x₃ = x₀ + Δ₁ + Δ₂ + Δ₃`。下一层接收的是累加结果，仅凭 `x₃` 无法还原某一次更新的具体数值。

### mHC 多残差流

[mHC](https://arxiv.org/abs/2512.24880) 将一条残差流扩展为多条。以图中的 4 条为例，每个 token 保留 4 个行向量。进入子层时，先将这 4 个向量加权合成一个向量，执行一次 Attention 或 FFN，再将更新量按不同权重写回 4 条残差流。

原有的 4 个行向量也会通过一个 `[4, 4]` 矩阵相互混合。mHC 将该矩阵约束为近似双随机矩阵，即元素非负，每行、每列之和都接近 1，从而限制多层连续混合带来的信号放大。

### Attention Residuals

[Attention Residuals](https://arxiv.org/abs/2603.15031) 在**层与层之间**计算注意力。以句子 `The cat sat on the mat because it was tired.` 中的 `it` 为例，当前层用一个可学习的查询向量，对之前各层在第 8 个位置的输出打分，经 Softmax 归一化后加权求和。这样，第 12 层就可以单独提高第 5 层在该位置的输出权重。

完整的逐层注意力需要保存和读取各层输出。分块版本 Block AttnRes 将相邻层划分为一组，组内先相加，再对各组结果计算注意力。这样可以减少读取的向量数，权重分配的粒度也从单层变成了层组。

## Engram 短语查表

[Engram](https://arxiv.org/abs/2601.07372) 将连续多个 token 组成的短片段作为查询依据，直接从训练得到的嵌入表中获取短语特征。

![Engram 按短片段检索向量并写入残差流](./images/08-engram.png)

*[01:38:07 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=5887) · 底部的哈希函数将连续 token 映射到表中的行号，查出的向量经过门控后，在左侧加号处写入残差流。*

以 `mat` 所在的位置为例，对应的二元组为 `the mat`，三元组为 `on the mat`。模型根据各组 token ID 计算哈希索引，读取相应的向量，再根据当前隐藏状态计算门控系数，控制短语特征对当前位置的影响。

Engram 的嵌入表属于模型参数，相同的 token 序列可以跨对话查询同一组表项。KV Cache 保存的是当前序列在各层计算出的 K、V。即使短语相同，前文变化后，对应的 K、V 通常也需要重新计算。

## 预测目标与生成顺序

### 多 token 预测与推测解码

在 GPT-2 的训练过程中，`it` 所在的位置预测 `was`，下一个位置 `was` 预测 `tired`。多 token 预测（MTP）在标准的下一词预测任务上增加了更远位置的预测目标。

![多词预测起草候选并交给主模型验证](./images/08-mtp.png)

*[01:40:01 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=6001) · 中间的 MTP 模块生成候选 token，主模型并行验证。图中左下角记录了本轮接受的两个 token。*

[DeepSeek-V3 的 MTP 模块](https://arxiv.org/html/2412.19437v1#S2.SS2) 使用 `it` 的隐藏状态和训练样本中 `was` 的嵌入来预测 `tired`。这样，预测 `was` 和 `tired` 产生的损失都会参与更新 `it` 对应的隐藏表示。

推理时可以移除 MTP 模块，也可以将它用于推测解码。例如，先生成 `was tired` 这段候选序列，再由主模型一次验证多个位置，保留从头开始连续通过验证的部分。候选接受率较低时，额外的起草和验证开销会抵消部分加速收益。

### 扩散语言模型

[LLaDA](https://arxiv.org/abs/2502.09992) 等扩散语言模型通过多轮预测填充掩码位置。以句尾的三个 token 为例，一种可能的生成顺序如下。

```text
because it [MASK] [MASK] [MASK]
because it was    [MASK] .
because it was    tired  .
```

每轮可以同时预测多个位置，保留置信度较高的结果，其余位置留到下一轮重新预测。第二轮预测 `tired` 时，可以同时利用左侧的 `was` 和右侧的句号。实际生成开销取决于每轮处理的序列长度和迭代次数。

## 模型配置中的常用字段

![模型配置文件里的六类字段和对应的架构设计](./images/08-config.png)

*[01:45:19 中配](https://www.bilibili.com/video/BV1dDCVzoEPp/?t=6319) · 左上角的 8 表示每层 KV 头数，右下角的 2048 表示稀疏注意力索引器最多选取的历史位置数。*

分析模型的推理开销时，可以结合 `config.json`，将前面讨论的 KV 存储量、每步访问的历史范围和专家计算量分开估算。不同模型使用的字段名略有差异。

| 统计项 | 相关配置及含义 |
| --- | --- |
| 每个 token 的缓存大小 | 普通 KV 缓存取决于层数、KV 头数 `num_key_value_heads`、头维度 `head_dim` 和存储精度。MLA 需要结合压缩维度 `kv_lora_rank` 和位置键维度计算。 |
| 每步读取的历史范围 | 全注意力读取全部可见位置，滑窗注意力受 `sliding_window` 限制，稀疏注意力由 `index_topk` 限制主注意力选取的位置数。 |
| 每个 token 的专家计算量 | `n_routed_experts` 表示路由专家总数，`num_experts_per_tok` 表示每次选中的数量。共享专家 `n_shared_experts` 需另外计入。 |

例如，使用 32 个查询头、8 个 KV 头的 GQA 模型，缓存大小按 8 个 KV 头计算。稀疏注意力从 13 万个历史位置中选取 2048 个位置时，主注意力只读取选中的位置，但模型仍可能需要保存完整的历史 KV。
