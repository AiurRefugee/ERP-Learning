# ERP应用综合模拟案例

## ERP应用综合模拟案例

本章提供一个 ERP 应用的综合模拟案例。

这个模拟案例以脚踏车产品族的单轮脚踏车作为模拟产品，首先建立了为应用 ERP 所需的基础数据，然后是企业经营运作过程的模拟，包括销售与运营规划，接收客户订单，制定主生产计划，MRP 展开并生成采购订单和生产订单，下达采购订单，下达生产订单，采购订单接收入库，生产订单完工入库，客户订单发运，产品成本核算，基本上涵盖了企业经营运作的全过程。这个综合模拟实例可以使用某种 ERP 软件上机实习，也可以手工计算。通过这个综合模拟实例可以把前面所学的知识联系起来，切实从整体上体会、理解和掌握 ERP 的知识体系。

### 14.1 建立基础数据

### 1. 物料基本信息

A 公司生产单轮脚踏车、双轮脚踏车和三轮车。在整个的模拟过程中，我们将以单轮脚踏车为例。

单轮脚踏车的结构如图14.1所示。单轮脚踏车由车轮组件、车座和车座架装配而成。其中，车轮组件需要由采购来的零部件脚蹬、轮胎和瓦圈装配而成，车座架由采购件镀铬铝管加工而成，车座是采购件。ERP的计划功能将对在本公司加工或装配而成的物料生成生产订单，对于采购件生成采购订单。

![插图](http://100.123.26.10:5244/d/nuc/images/14_ERP应用综合模拟案例/image_001.jpg)


*图 14.1 单轮脚踏车的结构*

在图 14.1 所示的产品结构中所涉及的各种物料的基本信息如表 14.1 所示。

<div style="text-align: center;">表 14.1 单轮脚踏车物料信息</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>物料代码</td><td style='text-align: center; word-wrap: break-word;'>物料名称</td><td style='text-align: center; word-wrap: break-word;'>度量单位</td><td style='text-align: center; word-wrap: break-word;'>制造或购买信息</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7002</td><td style='text-align: center; word-wrap: break-word;'>单轮脚踏车</td><td style='text-align: center; word-wrap: break-word;'>辆</td><td style='text-align: center; word-wrap: break-word;'>制造物料\n计划每次生产出一周的供应量，最少生产30辆。一周供应量的生产提前期为2个工作日</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7010</td><td style='text-align: center; word-wrap: break-word;'>车轮组件</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>制造物料\n计划每次生产出两周的供应量，最少生产50件。两周供应量的生产提前期为3个工作日</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7015</td><td style='text-align: center; word-wrap: break-word;'>车座</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>采购物料\n从B公司购进，采购提前期3天。每两周交货一次，不另收费</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7020</td><td style='text-align: center; word-wrap: break-word;'>车座架</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>制造物料\n计划每次生产出两周的供应量，最少生产50件。两周供应量的生产提前期为3个工作日</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7025</td><td style='text-align: center; word-wrap: break-word;'>脚蹬</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>采购物料\n从B公司购进，采购提前期3天，最小订货量100件，供应商按每箱50件进行包装。每两周交货一次，不另收费</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7030</td><td style='text-align: center; word-wrap: break-word;'>轮胎</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>采购物料\n从C公司购进，采购提前期3天，最小订货量100件，供应商按每箱25件进行包装。每两周交货一次，不另收费</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7040</td><td style='text-align: center; word-wrap: break-word;'>瓦圈</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>采购物料\n从B公司购进，采购提前期2天。每两周交货一次，不另收费</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7050</td><td style='text-align: center; word-wrap: break-word;'>镀铬铝管\n(长2英尺)</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>采购物料\n从D公司购进，采购提前期1天，最小订货量25件，供应商按每箱25件进行包装。每两周交货一次，不另收费</td></tr></table>

### 2. 物料主文件

为了能够让 ERP 系统使用以上的物料信息，必须为 ERP 系统建立物料主文件。通常，物料主文件中有很多信息。为了简化，我们只建立最基本的 7 条信息，即物料代码、物料名称、度量单位、订货策略、订货批量、批量调整因子和提前期。其中，物料代码、物料名称、度量单位和提前期信息可以从表 14.1 中最后一列关于制造或购买信息的描述中直接获取，但是要获取关于订货策略、订货批量、批量调整因子的信息却要进行简单的分析。现在以 7002 和 7025 为例分析如下。

## (1) 7002

表 14.1 中对于 7002 关于制造或购买信息的描述是 “计划每次生产出一周的供应量，最少生产 30 辆”。由此得出，订货策略是时区订货策略，即每次订货满足固定数量的时区内的需求。订货策略既然是时区订货策略，那么，订货批量就要由固定的时区数来确定。从上面的描述可知，这个固定的时区数是一周。在本章的综合模拟案例中，将以 “天” 作为计划时

区单位。由于 ERP 的计划通常采用工厂日历，而工厂日历中是不出现节假日的，所以一周即是 5 天。“最少生产 30 辆”指明“最小订货量”是 30 。

## (2) 7025

表 14.1 中对于 7025 关于制造或购买信息的描述是 “从 B 公司购进，采购提前期 3 天，最小订货量 100 件，供应商按每箱 50 件进行包装。每两周交货一次，不另收费”。由 “每两周交货一次，不另收费” 可以得出，订货策略是时区订货策略，批量的天数是 10 天。最小订货量已经明确指明是 100 件，而 “供应商按每箱 50 件进行包装” 意味着订货批量必须是 50 的倍数，即批量倍数是 50 。

对其他的物料可以进行类似的分析，于是得到表 14.2 所示的物料主文件，其中包括了单轮脚踏车以及制造这种脚踏车所需的所有物料。

<div style="text-align: center;">表 14.2 物料主文件</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>物料代码</td><td style='text-align: center; word-wrap: break-word;'>物料名称</td><td style='text-align: center; word-wrap: break-word;'>度量单位</td><td style='text-align: center; word-wrap: break-word;'>订货策略</td><td style='text-align: center; word-wrap: break-word;'>批量天数</td><td style='text-align: center; word-wrap: break-word;'>批量调整因子</td><td style='text-align: center; word-wrap: break-word;'>提前期</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7002</td><td style='text-align: center; word-wrap: break-word;'>单轮脚踏车</td><td style='text-align: center; word-wrap: break-word;'>辆</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>5天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：30</td><td style='text-align: center; word-wrap: break-word;'>2天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7010</td><td style='text-align: center; word-wrap: break-word;'>车轮组件</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：50</td><td style='text-align: center; word-wrap: break-word;'>3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7015</td><td style='text-align: center; word-wrap: break-word;'>车座</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7020</td><td style='text-align: center; word-wrap: break-word;'>车座架</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：50</td><td style='text-align: center; word-wrap: break-word;'>3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7025</td><td style='text-align: center; word-wrap: break-word;'>脚蹬</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：100\n批量倍数：50</td><td style='text-align: center; word-wrap: break-word;'>3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7030</td><td style='text-align: center; word-wrap: break-word;'>轮胎</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：100\n批量倍数：25</td><td style='text-align: center; word-wrap: break-word;'>3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7040</td><td style='text-align: center; word-wrap: break-word;'>瓦圈</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>2天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7050</td><td style='text-align: center; word-wrap: break-word;'>镀铬铝管(长2英尺)</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>时区批量</td><td style='text-align: center; word-wrap: break-word;'>10天</td><td style='text-align: center; word-wrap: break-word;'>最小批量：25\n批量倍数：25</td><td style='text-align: center; word-wrap: break-word;'>1天</td></tr></table>

### 3. 物料清单

在 ERP 软件系统中建立单轮脚踏车的物料清单，只需要将图 14.1 所示的架构转换成软件系统所要求的文件就可以了。如果是手工进行本模拟过程，则图 14.1 即可用作物料清单。在下面的讨论中，我们就以图 14.1 作为单轮脚踏车的物料清单。

### 4. 工作中心

为简化，只设一个工作中心，编号为01，所有的装配制造工序都在工作中心01进行。该工作中心的工时费率是每小时100元，制造费(装配制造间接费)率每小时40元。

### 5. 工艺路线

为7002、7010和7020建立工艺路线，如表14.3～14.5所示。工艺路线中只有一道工序，只用到工作中心01。

<div style="text-align: center;">表 14.3 物料 7002 的工艺路线</div>


物料编码：7002 物料名称：20英寸单轮脚踏车


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>工 序</td><td style='text-align: center; word-wrap: break-word;'>工 作 中 心</td><td style='text-align: center; word-wrap: break-word;'>工 序 描 述</td><td style='text-align: center; word-wrap: break-word;'>每件加工时间/小时</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>1</td><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>装配</td><td style='text-align: center; word-wrap: break-word;'>0.2</td></tr></table>

<div style="text-align: center;">表 14.4 物料 7010 的工艺路线</div>


物料编码：7010 物料名称：车轮组件


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>工 序</td><td style='text-align: center; word-wrap: break-word;'>工 作 中 心</td><td style='text-align: center; word-wrap: break-word;'>工 序 描 述</td><td style='text-align: center; word-wrap: break-word;'>每件加工时间/小时</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>1</td><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>装配</td><td style='text-align: center; word-wrap: break-word;'>0.2</td></tr></table>

<div style="text-align: center;">表 14.5 物料 7020 的工艺路线</div>


物料编码：7020 物料名称：车座架


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>工 序</td><td style='text-align: center; word-wrap: break-word;'>工 作 中 心</td><td style='text-align: center; word-wrap: break-word;'>工 序 描 述</td><td style='text-align: center; word-wrap: break-word;'>每件加工时间/小时</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>1</td><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>制造</td><td style='text-align: center; word-wrap: break-word;'>0.1</td></tr></table>

### 6. 库存主文件

假定 A 公司只有一个仓库，编号 01，仓库中有若干库位，分别存放不同的物料。库位主文件如表 14.6 所示。

<div style="text-align: center;">表14.6 库位主文件</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>编号</td><td style='text-align: center; word-wrap: break-word;'>库位</td><td style='text-align: center; word-wrap: break-word;'>存放的物料</td><td style='text-align: center; word-wrap: break-word;'>物料数量</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>7002</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>02</td><td style='text-align: center; word-wrap: break-word;'>7010</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>03</td><td style='text-align: center; word-wrap: break-word;'>7015</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>04</td><td style='text-align: center; word-wrap: break-word;'>7020</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>05</td><td style='text-align: center; word-wrap: break-word;'>7025</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>06</td><td style='text-align: center; word-wrap: break-word;'>7030</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>07</td><td style='text-align: center; word-wrap: break-word;'>7040</td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>01</td><td style='text-align: center; word-wrap: break-word;'>08</td><td style='text-align: center; word-wrap: break-word;'>7050</td><td style='text-align: center; word-wrap: break-word;'></td></tr></table>

### 7. 客户主文件

为简化，假定只有客户 E。客户 E 的主文件如表 14.7 所示。

<div style="text-align: center;">表14.7 客户主文件</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>客户代码</td><td style='text-align: center; word-wrap: break-word;'>名称</td><td style='text-align: center; word-wrap: break-word;'>总部地址</td><td style='text-align: center; word-wrap: break-word;'>收货地址</td><td style='text-align: center; word-wrap: break-word;'>付款地址</td><td style='text-align: center; word-wrap: break-word;'>付款联系人</td><td style='text-align: center; word-wrap: break-word;'>付款联系人电话</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>001</td><td style='text-align: center; word-wrap: break-word;'>E</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td></tr></table>

注：客户的总部地址、收货地址和付款地址可以是同一个地址，也可以是不同的地址。

### 8. 供应商主文件

供应商主文件如表14.8所示。其中有3家供应商，即供应商B、供应商C和供应商D。

<div style="text-align: center;">表14.8 供应商主文件</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>供应商代码</td><td style='text-align: center; word-wrap: break-word;'>名称</td><td style='text-align: center; word-wrap: break-word;'>总部地址</td><td style='text-align: center; word-wrap: break-word;'>发货地址</td><td style='text-align: center; word-wrap: break-word;'>收款地址</td><td style='text-align: center; word-wrap: break-word;'>收款联系人</td><td style='text-align: center; word-wrap: break-word;'>收款联系人电话</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>001</td><td style='text-align: center; word-wrap: break-word;'>B</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>002</td><td style='text-align: center; word-wrap: break-word;'>C</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>003</td><td style='text-align: center; word-wrap: break-word;'>D</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td><td style='text-align: center; word-wrap: break-word;'>略</td></tr></table>

注：供应商的总部地址、发货地址和收款地址可以是同一个地址，也可以是不同的地址。

## 建立销售与运营规划

### 1. 建立产品族物料清单

如前所述，A 公司生产单轮脚踏车、双轮脚踏车和三轮脚踏车。这些产品形成一个产品族，这个产品族的物料清单如图 14.2 所示。其中的百分比是根据销售的历史数据确定的。

![插图](http://100.123.26.10:5244/d/nuc/images/14_ERP应用综合模拟案例/image_002.jpg)


*图 14.2 脚踏车产品族物料清单*


### 2. 建立产品族销售规划

销售规划是在市场部门所作的销售预测的基础上，经由企业高层领导主持的销售与运营规划会议确定的。具体数据略。

### 3. 建立产品族生产规划

表 14.9 给出了脚踏车产品族的生产规划。其中的生产规划数据是根据销售规划的数据，并考虑生产能力和库存的合理性而得出的，也要经由企业高层领导主持的销售与运营规划会议批准。

<div style="text-align: center;">表 14.9 脚踏车产品族的生产规划（当前日期：2017年6月30日）</div>


单位：辆


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>月份</td><td style='text-align: center; word-wrap: break-word;'>6</td><td style='text-align: center; word-wrap: break-word;'>7</td><td style='text-align: center; word-wrap: break-word;'>8</td><td style='text-align: center; word-wrap: break-word;'>9</td><td style='text-align: center; word-wrap: break-word;'>10</td><td style='text-align: center; word-wrap: break-word;'>11</td><td style='text-align: center; word-wrap: break-word;'>12</td><td style='text-align: center; word-wrap: break-word;'>1</td><td style='text-align: center; word-wrap: break-word;'>2</td><td style='text-align: center; word-wrap: break-word;'>3</td><td style='text-align: center; word-wrap: break-word;'>4</td><td style='text-align: center; word-wrap: break-word;'>5</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>生产规划</td><td style='text-align: center; word-wrap: break-word;'>640</td><td style='text-align: center; word-wrap: break-word;'>640</td><td style='text-align: center; word-wrap: break-word;'>600</td><td style='text-align: center; word-wrap: break-word;'>800</td><td style='text-align: center; word-wrap: break-word;'>800</td><td style='text-align: center; word-wrap: break-word;'>960</td><td style='text-align: center; word-wrap: break-word;'>1 000</td><td style='text-align: center; word-wrap: break-word;'>1 000</td><td style='text-align: center; word-wrap: break-word;'>1 000</td><td style='text-align: center; word-wrap: break-word;'>1 000</td><td style='text-align: center; word-wrap: break-word;'>1 000</td><td style='text-align: center; word-wrap: break-word;'>1 000</td></tr></table>

### 14.3 建立生产预测

根据表 14.9 所示的脚踏车产品族生产规划和图 14.2 所示的产品族物料清单，得出单轮脚踏车的生产预测，如表 14.10 所示。计算的方法是将产品族的生产规划数据乘以产品族物料清单中相应于单轮脚踏车的百分比。例如，6 月份的生产预测是  $ 640 \times 25\% = 160 $（辆）。

<div style="text-align: center;">表 14.10 单论脚踏车产品族的生产预测（当前日期：2017年6月30日）</div>


单位：辆


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>月份</td><td style='text-align: center; word-wrap: break-word;'>6</td><td style='text-align: center; word-wrap: break-word;'>7</td><td style='text-align: center; word-wrap: break-word;'>8</td><td style='text-align: center; word-wrap: break-word;'>9</td><td style='text-align: center; word-wrap: break-word;'>10</td><td style='text-align: center; word-wrap: break-word;'>11</td><td style='text-align: center; word-wrap: break-word;'>12</td><td style='text-align: center; word-wrap: break-word;'>1</td><td style='text-align: center; word-wrap: break-word;'>2</td><td style='text-align: center; word-wrap: break-word;'>3</td><td style='text-align: center; word-wrap: break-word;'>4</td><td style='text-align: center; word-wrap: break-word;'>5</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>生产预测</td><td style='text-align: center; word-wrap: break-word;'>160</td><td style='text-align: center; word-wrap: break-word;'>160</td><td style='text-align: center; word-wrap: break-word;'>150</td><td style='text-align: center; word-wrap: break-word;'>200</td><td style='text-align: center; word-wrap: break-word;'>200</td><td style='text-align: center; word-wrap: break-word;'>240</td><td style='text-align: center; word-wrap: break-word;'>250</td><td style='text-align: center; word-wrap: break-word;'>250</td><td style='text-align: center; word-wrap: break-word;'>250</td><td style='text-align: center; word-wrap: break-word;'>250</td><td style='text-align: center; word-wrap: break-word;'>250</td><td style='text-align: center; word-wrap: break-word;'>250</td></tr></table>

## 接收客户订单

销售部门接到来自客户 E 关于单轮脚踏车的订单，订单编号 E001，要求在 2017 年 7 月 11 日交货 35 辆。销售部门已经对客户订单 E001 作出了按时供货的承诺。

### 14.5 制定主生产计划

制定单轮脚踏车的主生产计划如表14.11所示。限于版面，只显示了6月份和7月份的一部分计划。其中，生产预测是将表14.10中的生产预测160按4周分配得到的。例如， $ 40=160\times25\% $。

<div style="text-align: center;">表 14.11 单轮脚踏车的主生产计划</div>


初始库存量：80 订货策略：时区批量 批量天数：5 天 最小批量：30 提前期：2 天


<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>时 区</td><td style='text-align: center; word-wrap: break-word;'>0627</td><td style='text-align: center; word-wrap: break-word;'>0628</td><td style='text-align: center; word-wrap: break-word;'>0629</td><td style='text-align: center; word-wrap: break-word;'>0630</td><td style='text-align: center; word-wrap: break-word;'>0701</td><td style='text-align: center; word-wrap: break-word;'>0704</td><td style='text-align: center; word-wrap: break-word;'>0705</td><td style='text-align: center; word-wrap: break-word;'>0706</td><td style='text-align: center; word-wrap: break-word;'>0707</td><td style='text-align: center; word-wrap: break-word;'>0708</td><td style='text-align: center; word-wrap: break-word;'>0711</td><td style='text-align: center; word-wrap: break-word;'>0712</td><td style='text-align: center; word-wrap: break-word;'>0713</td><td style='text-align: center; word-wrap: break-word;'>0714</td><td style='text-align: center; word-wrap: break-word;'>0715</td><td style='text-align: center; word-wrap: break-word;'>0718</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>生产预测</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>客户订单</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>35</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>总需求</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>主生产计划</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>预计可用量</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td><td style='text-align: center; word-wrap: break-word;'>0</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>ATP</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>主生产计划下达</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr></table>

注：表中总需求新的值选取生产预测和客户订单二者中的较大值。

### 14.6 MRP 计算、生成采购订单和生产订单

MRP 的计算要对图 14.1 所示的物料清单中的所有物料进行计算。但为简化，只考虑从 7002 到 7010 再到 7025 的一个分支，如表 14.12 所示。

如果使用某种 ERP 软件系统，则可以运行 MRP，对模拟实例所涉及的所有物料进行全面计算。

<div style="text-align: center;">表 14.12 MRP 的计算、生成生产订单和采购订单</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>时区</td><td style='text-align: center; word-wrap: break-word;'>0627</td><td style='text-align: center; word-wrap: break-word;'>0628</td><td style='text-align: center; word-wrap: break-word;'>0629</td><td style='text-align: center; word-wrap: break-word;'>0630</td><td style='text-align: center; word-wrap: break-word;'>0701</td><td style='text-align: center; word-wrap: break-word;'>0704</td><td style='text-align: center; word-wrap: break-word;'>0705</td><td style='text-align: center; word-wrap: break-word;'>0706</td><td style='text-align: center; word-wrap: break-word;'>0707</td><td style='text-align: center; word-wrap: break-word;'>0708</td><td style='text-align: center; word-wrap: break-word;'>0711</td><td style='text-align: center; word-wrap: break-word;'>0712</td><td style='text-align: center; word-wrap: break-word;'>0713</td><td style='text-align: center; word-wrap: break-word;'>0714</td><td style='text-align: center; word-wrap: break-word;'>0715</td><td style='text-align: center; word-wrap: break-word;'>0718</td></tr><tr><td colspan="17">7002 初始库存量：80 订货策略：时区批量 批量天数：5天 最小批量：30 提前期：2天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>主生产计划下达</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td colspan="17">7010 初始库存量：0 订货策略：时区批量 批量天数：10天 最小批量：50 提前期：3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>毛需求</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>40</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>计划订单</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>80</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>计划订单下达</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>80</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td colspan="17">7025 初始库存量：0 订货策略：时区批量 批量天数：10天 最小批量：100 批量倍数：50，提前期：3天</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>毛需求</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>160</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>计划订单</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>200</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr><tr><td style='text-align: center; word-wrap: break-word;'>计划订单下达</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'>200</td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td><td style='text-align: center; word-wrap: break-word;'></td></tr></table>

## 下达采购订单、接收采购订单入库

ERP 系统会在 6 月 29 日向采购计划员发出关于下达编码为 7025 的物料(脚蹬)采购订单的建议信息，采购数量为 200 件。采购计划员认为建议合理，予以采纳。于是向供应商 B 下达采购订单，采购脚蹬 200 件。

按计划，将于7月4日收到B公司发来脚蹬200件，经检验合格，存于库位0105。

假定脚蹬的采购价格是每件10元。

财务部门的应付账款人员得到仓库的收货信息并收到供应商寄来的付款通知单，则按照和供应商的约定条款进行付款。

### 14.8 下达生产订单、接收生产订单入库

### 1. 车轮组件(7010)

ERP 系统会在 7 月 4 日向生产计划员发出关于下达编码为 7010 的物料（车轮组件）生产订

单的建议信息，生产数量为80件。生产计划员认为建议合理，予以采纳。于是向车间下达生产订单，组装车轮组件80件。

车间将从仓库领取脚蹬(7025)160件、轮胎(7030)80件、瓦圈(7040)80件，组装成车轮组件80件。

按计划，80件车轮组件的组装任务将于7月7日完成，经检验合格，存入库位0102。

### 2. 单轮脚踏车(7002)

ERP 系统会在 7 月 7 日向生产计划员发出关于下达编码为 7002 的物料(单轮脚踏车)生产订单的建议信息，生产数量为 40 件。生产计划员认为建议合理，予以采纳。于是向车间下达生产订单，组装单轮脚踏车 40 辆。

车间将从仓库领取车轮组件(7010)40件、车座(7015)40件、车座架(7020)40件，组装成单轮脚踏车40辆。

按计划，40辆单轮脚踏车的组装任务将于7月14日完成，经检验合格，存入库位0101。

### 14.9 向客户发货

ERP系统会在7月11日向销售部门的发货人员发出关于客户订单E001的发货建议信息，建议向客户E发运单轮脚踏车35辆。销售部门的发货人员认为建议合理，经财务部门批准，从仓库0101库位提取单轮脚踏车35辆，按照客户主文件中记录的收货地址，发运给客户E。财务部门的应收账款人员按照客户主文件中记录的付款地址和付款联系人向客户E寄出收款通知单，并按照客户主文件中记录的联系电话通知客户E的付款联系人，要求付款。

### 14.10 产品成本核算

按照 ERP 的滚加法来计算单轮脚踏车的成本的过程如图 14.3 所示。

![插图](http://100.123.26.10:5244/d/nuc/images/14_ERP应用综合模拟案例/image_003.jpg)


*图 14.3 单轮脚踏车的成本核算*

已知所有采购件的材料费（含采购件费和采购间接费），如表 14.13 所示。

<div style="text-align: center;">表 14.13 采购件的材料成本</div>



<table border=1 style='margin: auto; word-wrap: break-word;'><tr><td style='text-align: center; word-wrap: break-word;'>物料代码</td><td style='text-align: center; word-wrap: break-word;'>物料名称</td><td style='text-align: center; word-wrap: break-word;'>度量单位</td><td style='text-align: center; word-wrap: break-word;'>采购成本/元</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7015</td><td style='text-align: center; word-wrap: break-word;'>车座</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>22</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7025</td><td style='text-align: center; word-wrap: break-word;'>脚蹬</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>15</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7030</td><td style='text-align: center; word-wrap: break-word;'>轮胎</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>30</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7040</td><td style='text-align: center; word-wrap: break-word;'>瓦圈</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>25</td></tr><tr><td style='text-align: center; word-wrap: break-word;'>7050</td><td style='text-align: center; word-wrap: break-word;'>2英尺的镀铬铝管</td><td style='text-align: center; word-wrap: break-word;'>件</td><td style='text-align: center; word-wrap: break-word;'>9</td></tr></table>

下面来计算制造件的成本。

### 1. 车轮组件(7010)的成本

所以，车轮组件(7010)增值成本=20+8=28(元)。

车轮组件(7010)累计成本等于7025、7030、7040三项采购件的采购成本之和，即 $ 15\times2+30+25=85 $（元）。

于是，车轮组件(7010)的成本=28+85=113(元)。

### 2. 车座架(7020)的成本

所以，车座架(7020)的增值成本=10+4=14(元)。

车座架(7020)的累计成本等于2英尺的镀铬铝管(7050)的采购成本，即9元。于是，车座架(7020)的成本=14+9=23(元)。

### 3. 单轮脚踏车(7002)的成本

单轮脚踏车(7002)的成本=增值成本+累计成本

单轮脚踏车(7002)的增值成本=本层直接人工费+本层制造费

本层直接人工费=工作中心01的人工费率×7002工艺路线中记录的工时数

 $ =100 \times 0.2 = 20 $（元）

本层制造费=工作中01的制造费率×7002工艺路线记录的工时数= $ 40 \times 0.2 = 8 $（元）

所以，单轮脚踏车(7002)的增值成本=20+8=28(元)。

单轮脚踏车(7002)的累计成本等于7010、7015、7020三项物料的成本之和，即 $ 113+22+23=158 $（元）。

于是，单轮脚踏车(7002)的成本=28+158=186(元)。

![图标](http://100.123.26.10:5244/d/nuc/images/14_ERP应用综合模拟案例/image_004.jpg)


## 思考题

1. 在本章案例中装配了40辆单轮脚踏车，但是只向客户发货35辆，余5辆存于仓库中，这5辆单轮脚踏车的库存目的是什么？

2. 在本章案例中，和第1题中的5辆单轮脚踏车具有相同库存目的的物料库存还有哪些?