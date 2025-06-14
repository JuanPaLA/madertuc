<?php

namespace OPTIMIZER\Api\core\orders\domain;

use OPTIMIZER\Api\core\orders\domain\dtos\OrderDto;

class Order {
    /**
     * @var CutItem[]
     */
    public readonly array $cutItems;

    /**
     * @param int $id
     * @param string $projectName
     * @param string $customerName
     * @param string $customerNID
     * @param string $customerEmail
     * @param \DateTime $createdAt
     * @param \DateTime $updatedAt
     * @param Row[] $rows
     * @param ProjectConfig $config
     */
    public function __construct(
        public readonly int       $id,
        public readonly string    $projectName,
        public readonly string    $customerName,
        public readonly string    $customerNID,
        public readonly string    $customerEmail,
        public readonly \DateTime $createdAt,
        public readonly \DateTime $updatedAt,
        public readonly array $rows,
        public readonly ProjectConfig $config
    ) {
        $this->cutItems = CutItem::fromRows($this->rows);
    }

    /**
     * @param OrderDto $dto
     * @param int $id
     * @param Row[] $rows
     * @param ProjectConfig $config
     * @return Order
     */
    public static function fromOrderDto(OrderDto $dto, int $id, array $rows, ProjectConfig $config): Order {
        return new Order(
            id: $id,
            projectName: $dto->project_name,
            customerName: $dto->customer_name,
            customerNID: $dto->customer_nid,
            customerEmail: $dto->customer_email,
            createdAt: new \DateTime(),
            updatedAt: new \DateTime(),
            rows: $rows,
            config: $config
        );
    }

    /**
     * @return int
     */
    public function getId(): int {
        return $this->id;
    }

    /**
     * @return string
     */
    public function getProjectName(): string {
        return $this->projectName;
    }

    public function getCustomerName(): string {
        return $this->customerName;
    }

    public function getCustomerEmail(): string {
        return $this->customerEmail;
    }

    /**
     * @return \DateTime
     */
    public function getCreatedAt(): \DateTime {
        return $this->createdAt;
    }

    /**
     * @return \DateTime
     */
    public function getUpdatedAt(): \DateTime {
        return $this->updatedAt;
    }

    public function getCustomerNID(): string {
        return $this->customerNID;
    }

}